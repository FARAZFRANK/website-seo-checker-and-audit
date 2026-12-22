<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Handles 301/302/307 redirections and logs 404 hits.
 */
class Frank_SEO_Redirect_Manager {

	/**
	 * Register actions.
	 */
	public function init() {
		add_action( 'template_redirect', array( $this, 'handle_redirects_and_404s' ), 1 );
		add_action( 'post_updated', array( $this, 'auto_redirect_on_slug_change' ), 10, 3 );
	}

	/**
	 * Intercepts front-end requests for configured redirections, or logs 404 hits.
	 */
	public function handle_redirects_and_404s() {
		// Never run inside wp-admin, AJAX, cron, or REST requests.
		if ( is_admin() || wp_doing_ajax() || wp_doing_cron() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
			return;
		}

		global $wpdb;

		// Clean and parse URL (path relative to WordPress root)
		$request_uri = isset( $_SERVER['REQUEST_URI'] ) ? esc_url_raw( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '';
		$parsed_url = wp_parse_url( $request_uri );
		$path = isset( $parsed_url['path'] ) ? $parsed_url['path'] : '';

		// Strip site home subdirectory from request if WordPress is installed in a subdirectory
		$site_path = wp_parse_url( home_url(), PHP_URL_PATH );
		if ( ! empty( $site_path ) && $site_path !== '/' ) {
			if ( strpos( $path, $site_path ) === 0 ) {
				$path = substr( $path, strlen( $site_path ) );
			}
		}

		$path = '/' . ltrim( $path, '/' );

		// 1. Check if a redirection rule exists for this path
		$table_redirects = $wpdb->prefix . 'frank_seo_redirects';
		
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		// Match with and without the trailing slash: /old-post/ and /old-post are
		// the same URL to a visitor, but were different rows here.
		$alt_path = ( '/' === $path ) ? $path : ( '/' === substr( $path, -1 ) ? rtrim( $path, '/' ) : $path . '/' );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$rule = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $table_redirects WHERE url_from = %s OR url_from = %s", $path, $alt_path ) );

		if ( $rule ) {
			// Increment hits counter
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
			$wpdb->query( $wpdb->prepare( "UPDATE $table_redirects SET hits = hits + 1 WHERE id = %d", (int) $rule->id ) );

			// Trigger redirection redirecting to absolute URL or custom target
			$redirect_url = $rule->url_to;
			if ( strpos( $redirect_url, 'http' ) !== 0 ) {
				$redirect_url = home_url( $redirect_url );
			}

			$target_host = wp_parse_url( $redirect_url, PHP_URL_HOST );
			if ( $target_host ) {
				add_filter(
					'allowed_redirect_hosts',
					function ( $hosts ) use ( $target_host ) {
						$hosts[] = $target_host;
						return array_unique( $hosts );
					}
				);
			}

			wp_safe_redirect( $redirect_url, (int) $rule->status );
			exit;
		}

		// 2. Log 404 hits only when the request actually resulted in a 404.
		if ( ! is_404() ) {
			return;
		}

		// If no rule is found, log this 404 hit
		$table_404 = $wpdb->prefix . 'frank_seo_404_logs';
		$referer = isset( $_SERVER['HTTP_REFERER'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_REFERER'] ) ) : '';
		$user_agent = isset( $_SERVER['HTTP_USER_AGENT'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_USER_AGENT'] ) ) : '';

		// Check if this path already exists in the 404 log table
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$log_entry = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $table_404 WHERE url = %s", $path ) );

		if ( $log_entry ) {
			// Update hits count, last hit date, and referer
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
			$wpdb->update(
				$table_404,
				array(
					'hits'     => (int) $log_entry->hits + 1,
					'last_hit' => current_time( 'mysql' ),
					'referer'  => $referer,
				),
				array( 'id' => (int) $log_entry->id )
			);
		} else {
			// Create new 404 log entry
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			$wpdb->insert(
				$table_404,
				array(
					'url'        => $path,
					'referer'    => $referer,
					'user_agent' => $user_agent,
					'hits'       => 1,
					'last_hit'   => current_time( 'mysql' ),
				)
			);
		}
	}

	/**
	 * Automatically create a 301 redirect if a published post's slug changes.
	 */
	public function auto_redirect_on_slug_change( $post_id, $post_after, $post_before ) {
		// Only run for published posts
		if ( 'publish' !== $post_before->post_status || 'publish' !== $post_after->post_status ) {
			return;
		}

		// Only check if the post name (slug) actually changed
		if ( $post_before->post_name === $post_after->post_name ) {
			return;
		}

		$settings = get_option( 'frank_seo_settings', array() );
		$enable_auto_redirects = isset( $settings['enableAutoRedirects'] ) ? (bool) $settings['enableAutoRedirects'] : true;

		if ( ! $enable_auto_redirects ) {
			return;
		}

		// Calculate old and new paths.
		// The previous version mutated $post_after back to the old slug and then
		// read the same permalink twice, so $old_url === $new_url and no redirect
		// was ever stored.
		$old_url = get_permalink( $post_before );
		$new_url = get_permalink( $post_after );

		if ( ! $old_url || ! $new_url || $old_url === $new_url ) {
			return;
		}

		$old_path = wp_parse_url( $old_url, PHP_URL_PATH );
		$new_path = wp_parse_url( $new_url, PHP_URL_PATH );

		if ( $old_path && $new_path && $old_path !== $new_path ) {
			global $wpdb;
			$table_redirects = $wpdb->prefix . 'frank_seo_redirects';

			// Check if redirect already exists to prevent duplicates
			// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
			$exists = $wpdb->get_var( $wpdb->prepare( "SELECT id FROM $table_redirects WHERE url_from = %s", $old_path ) );

			if ( ! $exists ) {
				$wpdb->insert(
					$table_redirects,
					array(
						'url_from'   => $old_path,
						'url_to'     => $new_path,
						'status'     => '301',
						'hits'       => 0,
						'created_at' => current_time( 'mysql' ),
					)
				);
			} else {
				// Update existing redirect to point to new path
				$wpdb->update(
					$table_redirects,
					array( 'url_to' => $new_path ),
					array( 'url_from' => $old_path )
				);
			}
			// phpcs:enable
		}
	}
}
