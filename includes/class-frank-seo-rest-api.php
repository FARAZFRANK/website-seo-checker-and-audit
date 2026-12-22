<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * The REST API functionality of the plugin.
 */

class Frank_SEO_REST_API {

	public function init() {
		add_action( 'rest_api_init', array( $this, 'register_routes' ) );
	}

	public function register_routes() {
		$namespace = 'frank-seo/v1';

		register_rest_route( $namespace, '/summary', array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => array( $this, 'get_summary' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		register_rest_route( $namespace, '/pages', array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => array( $this, 'get_pages' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		register_rest_route( $namespace, '/history', array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => array( $this, 'get_history' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		register_rest_route( $namespace, '/pages/(?P<id>\d+)', array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => array( $this, 'get_page_details' ),
			'permission_callback' => array( $this, 'check_permission' ),
			'args'                => array(
				'id' => array(
					'validate_callback' => function($param, $request, $key) {
						return is_numeric( $param );
					},
					'sanitize_callback' => 'absint',
				),
			),
		) ) ;

		register_rest_route( $namespace, '/pages/(?P<id>\d+)', array(
			'methods'             => WP_REST_Server::DELETABLE,
			'callback'            => array( $this, 'delete_page' ),
			'permission_callback' => array( $this, 'check_permission' ),
			'args'                => array(
				'id' => array(
					'validate_callback' => function($param, $request, $key) {
						return is_numeric( $param );
					},
					'sanitize_callback' => 'absint',
				),
			),
		) );

		register_rest_route( $namespace, '/pages/bulk-delete', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'bulk_delete_pages' ),
			'permission_callback' => array( $this, 'check_permission' ),
			'args'                => array(
				'ids' => array(
					'required'          => true,
					'validate_callback' => function($param, $request, $key) {
						return is_array( $param );
					},
					'sanitize_callback' => function($param, $request, $key) {
						return map_deep( $param, 'absint' );
					},
				),
			),
		) );

		register_rest_route( $namespace, '/scan', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'scan_all' ),
			'permission_callback' => array( $this, 'check_permission' ),
			'args'                => array(
				'page_ids' => array(
					'required'          => false,
					'validate_callback' => function($param, $request, $key) {
						return is_array( $param );
					},
					'sanitize_callback' => function($param, $request, $key) {
						return map_deep( $param, 'absint' );
					},
				),
			),
		) );

		register_rest_route( $namespace, '/scan/start-background', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'start_background_scan' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		register_rest_route( $namespace, '/scan/process-chunk', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'process_scan_chunk' ),
			'permission_callback' => '__return_true', // Authenticated by internal token
		) );

		register_rest_route( $namespace, '/scan/progress', array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => array( $this, 'get_scan_progress' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		register_rest_route( $namespace, '/pages-to-scan', array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => array( $this, 'get_pages_to_scan' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		register_rest_route( $namespace, '/scan/complete', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'scan_complete_report' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		register_rest_route( $namespace, '/issues/(?P<id>\d+)/status', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'update_issue_status' ),
			'permission_callback' => array( $this, 'check_permission' ),
			'args'                => array(
				'id' => array(
					'validate_callback' => function($param, $request, $key) {
						return is_numeric( $param );
					},
					'sanitize_callback' => 'absint',
				),
				'status' => array(
					'required' => true,
					'validate_callback' => function($param, $request, $key) {
						return in_array( $param, array('Open', 'Ignored', 'Fixed') );
					},
					'sanitize_callback' => 'sanitize_text_field',
				),
			),
		) );

		register_rest_route( $namespace, '/settings', array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => array( $this, 'get_settings' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		register_rest_route( $namespace, '/settings', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'update_settings' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		register_rest_route( $namespace, '/reset', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'reset_plugin' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		// Redirects routes
		register_rest_route( $namespace, '/redirects', array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => array( $this, 'get_redirects' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		register_rest_route( $namespace, '/redirects', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'save_redirect' ),
			'permission_callback' => array( $this, 'check_permission' ),
			'args'                => array(
				'url_from' => array(
					'required'          => true,
					'sanitize_callback' => 'sanitize_text_field',
				),
				'url_to' => array(
					'required'          => true,
					'sanitize_callback' => 'sanitize_text_field',
				),
				'status' => array(
					'required'          => false,
					'sanitize_callback' => 'absint',
				),
			),
		) );

		register_rest_route( $namespace, '/redirects/(?P<id>\d+)', array(
			'methods'             => WP_REST_Server::DELETABLE,
			'callback'            => array( $this, 'delete_redirect' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		// 404 Logs routes
		register_rest_route( $namespace, '/logs-404', array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => array( $this, 'get_404_logs' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		register_rest_route( $namespace, '/logs-404/(?P<id>\d+)', array(
			'methods'             => WP_REST_Server::DELETABLE,
			'callback'            => array( $this, 'delete_404_log' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		register_rest_route( $namespace, '/logs-404/clear', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'clear_404_logs' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		// Competitor Audit route
		register_rest_route( $namespace, '/competitor-audit', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'run_competitor_audit' ),
			'permission_callback' => array( $this, 'check_permission' ),
			'args'                => array(
				'url' => array(
					'required'          => true,
					'sanitize_callback' => 'esc_url_raw',
				),
			),
		) );

		// Competitor strategy route (uses the owner's own Gemini key)
		register_rest_route( $namespace, '/competitor-strategy', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'generate_competitor_strategy' ),
			'permission_callback' => array( $this, 'check_permission' ),
			'args'                => array(
				'url' => array(
					'required'          => true,
					'sanitize_callback' => 'esc_url_raw',
				),
			),
		) );

		// AI Optimization route
		register_rest_route( $namespace, '/seo-ai/generate', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'generate_seo_meta_ai' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		// Bulk AI generation for the pages selected in the dashboard list
		register_rest_route( $namespace, '/seo-ai/bulk', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'generate_seo_meta_bulk' ),
			'permission_callback' => array( $this, 'check_permission' ),
			'args'                => array(
				'post_ids' => array(
					'required'          => true,
					'validate_callback' => function( $param ) {
						return is_array( $param );
					},
					'sanitize_callback' => function( $param ) {
						return array_slice( array_values( array_filter( array_map( 'absint', (array) $param ) ) ), 0, self::AI_BULK_LIMIT );
					},
				),
			),
		) );

		// Focus-keyword candidates (deterministic, no AI quota spent)
		register_rest_route( $namespace, '/seo-ai/keywords', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'suggest_keywords' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		// XML Sitemap routes
		register_rest_route( $namespace, '/sitemap/metadata', array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => array( $this, 'get_sitemap_metadata' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		register_rest_route( $namespace, '/sitemap/clear-cache', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'clear_sitemap_cache' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );
	}

	public function check_permission() {
		return current_user_can( 'manage_options' );
	}

	public function get_summary( $request ) {
		global $wpdb;
		$table_pages = $wpdb->prefix . 'frank_audit_pages';
		$table_issues = $wpdb->prefix . 'frank_audit_issues';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$total_pages = $wpdb->get_var( "SELECT COUNT(*) FROM $table_pages" );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$total_issues = $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM $table_issues WHERE status = %s", 'Open' ) );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$average_score = $wpdb->get_var( "SELECT AVG(seo_score) FROM $table_pages" );

		return rest_ensure_response( array(
			'total_pages' => (int) $total_pages,
			'total_issues' => (int) $total_issues,
			'average_score' => (int) $average_score,
		) );
	}

	public function get_pages( $request ) {
		global $wpdb;
		$table_pages = $wpdb->prefix . 'frank_audit_pages';

		// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$pages = $wpdb->get_results( "
			SELECT p.*,
				(SELECT COUNT(*) FROM {$wpdb->prefix}frank_audit_links l WHERE l.page_id = p.page_id AND l.link_type = 'internal') as internal_links,
				(SELECT COUNT(*) FROM {$wpdb->prefix}frank_audit_links l WHERE l.page_id = p.page_id AND l.link_type = 'external') as external_links
			FROM $table_pages p 
			ORDER BY p.last_scanned_at DESC LIMIT 100
		", ARRAY_A );
		// phpcs:enable
		foreach ( $pages as &$page ) {
			$page['page_id']        = (int) $page['page_id'];
			$page['seo_score']      = (int) $page['seo_score'];
			$page['errors_count']   = (int) $page['errors_count'];
			$page['warnings_count'] = (int) $page['warnings_count'];
			$page['notices_count']  = (int) $page['notices_count'];
			$page['internal_links'] = (int) $page['internal_links'];
			$page['external_links'] = (int) $page['external_links'];
			$page['post_type']      = get_post_type( $page['page_id'] ) ?: 'post';
			$page['post_date']      = get_post_field( 'post_date', $page['page_id'] ) ?: '';
		}
		unset( $page );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$total = $wpdb->get_var( "SELECT COUNT(*) FROM $table_pages" );

		return rest_ensure_response( array(
			'pages' => $pages,
			'total' => (int) $total
		) );
	}

	public function get_history( $request ) {
		global $wpdb;
		$table_history = $wpdb->prefix . 'frank_audit_history';
		$table_pages = $wpdb->prefix . 'frank_audit_pages';
		$table_issues = $wpdb->prefix . 'frank_audit_issues';

		// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$history = $wpdb->get_results( "
			SELECT h.*, p.title as page_title, i.issue_type, i.severity 
			FROM $table_history h
			LEFT JOIN $table_pages p ON h.page_id = p.page_id
			LEFT JOIN $table_issues i ON h.issue_id = i.issue_id
			ORDER BY h.created_at DESC 
			LIMIT 100
		", ARRAY_A );
		// phpcs:enable

		// Hydrate user display names
		foreach ( $history as &$item ) {
			$user_id = (int) $item['user_id'];
			$user_data = get_userdata( $user_id );
			$item['user_name'] = $user_data ? $user_data->display_name : __( 'Unknown User', 'frank-website-seo-checker-and-audit' );
			// Direct link to the WordPress editor so a logged-in report can be
			// fixed from here; empty when the post was deleted or not editable.
			$item['edit_url'] = get_edit_post_link( (int) $item['page_id'], 'raw' ) ?: '';
		}

		return rest_ensure_response( array( 'history' => $history ) );
	}

	public function get_page_details( $request ) {
		global $wpdb;
		$page_id = absint( $request->get_param( 'id' ) );
		$table_pages = $wpdb->prefix . 'frank_audit_pages';
		$table_issues = $wpdb->prefix . 'frank_audit_issues';
		$table_links = $wpdb->prefix . 'frank_audit_links';
		$table_history = $wpdb->prefix . 'frank_audit_history';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$page = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $table_pages WHERE page_id = %d", $page_id ), ARRAY_A );
		if ( ! $page ) {
			return new WP_Error( 'not_found', 'Page not found in audit database', array( 'status' => 404 ) );
		}

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		// Direct shortcut to the post editor for this audited page. Built server
		// side so subdirectory installs and custom post types get the right URL.
		$edit_url        = get_edit_post_link( (int) $page['page_id'], 'raw' );
		$page['edit_url'] = $edit_url ? $edit_url : '';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$page['linking_from_count'] = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(DISTINCT page_id) FROM $table_links WHERE url = %s AND link_type = 'internal'", $page['url'] ) );

		// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$issues = $wpdb->get_results( $wpdb->prepare( "
			SELECT i.*, 
				(SELECT MAX(created_at) FROM $table_history WHERE issue_id = i.issue_id AND action = 'Status Change') as status_updated_at
			FROM $table_issues i 
			WHERE i.page_id = %d 
			ORDER BY FIELD(i.severity, 'Error', 'Warning', 'Notice')
		", $page_id ), ARRAY_A );
		// phpcs:enable
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$links = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM $table_links WHERE page_id = %d ORDER BY link_id ASC", $page_id ), ARRAY_A );

		return rest_ensure_response( array(
			'page' => $page,
			'issues' => $issues,
			'links' => $links
		) );
	}

	public function delete_page( $request ) {
		global $wpdb;
		$page_id = absint( $request->get_param( 'id' ) );
		$table_pages = $wpdb->prefix . 'frank_audit_pages';
		$table_issues = $wpdb->prefix . 'frank_audit_issues';
		$table_history = $wpdb->prefix . 'frank_audit_history';
		$table_links = $wpdb->prefix . 'frank_audit_links';

		// Verify page exists
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$page = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $table_pages WHERE page_id = %d", $page_id ) );
		if ( ! $page ) {
			return new WP_Error( 'not_found', 'Page not found', array( 'status' => 404 ) );
		}

		// Delete from all four tables
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$wpdb->delete( $table_pages, array( 'page_id' => $page_id ) );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$wpdb->delete( $table_issues, array( 'page_id' => $page_id ) );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$wpdb->delete( $table_history, array( 'page_id' => $page_id ) );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$wpdb->delete( $table_links, array( 'page_id' => $page_id ) );

		return rest_ensure_response( array( 'success' => true, 'page_id' => $page_id ) );
	}

	public function bulk_delete_pages( $request ) {
		global $wpdb;
		$page_ids = $request->get_param( 'ids' );

		if ( empty( $page_ids ) || ! is_array( $page_ids ) ) {
			return new WP_Error( 'invalid_params', 'Invalid or empty IDs list', array( 'status' => 400 ) );
		}

		$page_ids = map_deep( $page_ids, 'absint' );
		$table_pages = $wpdb->prefix . 'frank_audit_pages';
		$table_issues = $wpdb->prefix . 'frank_audit_issues';
		$table_history = $wpdb->prefix . 'frank_audit_history';
		$table_links = $wpdb->prefix . 'frank_audit_links';

		$deleted_count = 0;
		foreach ( $page_ids as $page_id ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
			$deleted_pages = $wpdb->delete( $table_pages, array( 'page_id' => $page_id ) );
			if ( $deleted_pages ) {
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
				$wpdb->delete( $table_issues, array( 'page_id' => $page_id ) );
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
				$wpdb->delete( $table_history, array( 'page_id' => $page_id ) );
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
				$wpdb->delete( $table_links, array( 'page_id' => $page_id ) );
				$deleted_count++;
			}
		}

		return rest_ensure_response( array( 'success' => true, 'deleted_count' => $deleted_count ) );
	}

	public function update_issue_status( $request ) {
		global $wpdb;
		$issue_id = absint( $request->get_param( 'id' ) );
		$new_status = sanitize_text_field( $request->get_param( 'status' ) );
		$table_issues = $wpdb->prefix . 'frank_audit_issues';
		$table_history = $wpdb->prefix . 'frank_audit_history';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$issue = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $table_issues WHERE issue_id = %d", $issue_id ) );
		if ( ! $issue ) {
			return new WP_Error( 'not_found', 'Issue not found', array( 'status' => 404 ) );
		}

		$old_status = $issue->status;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$updated = $wpdb->update(
			$table_issues,
			array( 'status' => $new_status ),
			array( 'issue_id' => $issue_id )
		);

		if ( $updated !== false && $old_status !== $new_status ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			$wpdb->insert(
				$table_history,
				array(
					'issue_id' => $issue_id,
					'page_id' => $issue->page_id,
					'user_id' => get_current_user_id(),
					'action' => 'Status Change',
					'old_value' => $old_status,
					'new_value' => $new_status,
					'created_at' => current_time('mysql')
				)
			);
		}

		return rest_ensure_response( array( 'success' => true, 'new_status' => $new_status ) );
	}

	public function scan_all( $request ) {
		$page_ids = $request->get_param( 'page_ids' );

		if ( ! empty( $page_ids ) && is_array( $page_ids ) ) {
			$page_ids = map_deep( $page_ids, 'absint' );
			$pages = array();
			foreach ( $page_ids as $pid ) {
				$post = get_post($pid);
				if ($post && in_array($post->post_type, array('post', 'page'))) {
					$pages[] = $post;
				}
			}
		} else {
			$pages = get_posts( array(
				'post_type' => array('post', 'page'),
				'posts_per_page' => 20, // Limit to 20 per request to avoid timeouts
				'post_status' => 'publish'
			));
		}

		$auditor = new Frank_SEO_Auditor();
		$results = array();
		foreach ( $pages as $page ) {
			$results[] = $auditor->audit_post( $page->ID );
		}

		return rest_ensure_response( array( 'success' => true, 'scanned' => count($results), 'results' => $results ) );
	}

	public function start_background_scan( $request ) {
		$settings = get_option( 'frank_seo_settings', array() );

		$pages = get_posts( array(
			'post_type'      => array( 'post', 'page' ),
			'post_status'    => 'publish',
			'posts_per_page' => -1,
			'fields'         => 'ids',
		) );

		// "Discover & Crawl XML Sitemaps": add anything the sitemaps list that the
		// post query missed (custom post types, pages outside the query, etc).
		$discover_sitemaps = isset( $settings['xmlSitemaps'] ) ? (bool) $settings['xmlSitemaps'] : true;

		if ( $discover_sitemaps ) {
			$auditor = new Frank_SEO_Auditor();
			foreach ( $auditor->get_post_ids_from_sitemap() as $sitemap_post_id ) {
				if ( ! in_array( (int) $sitemap_post_id, $pages, true ) ) {
					$pages[] = (int) $sitemap_post_id;
				}
			}
		}

		if ( empty( $pages ) ) {
			return rest_ensure_response( array( 'success' => false, 'message' => 'No pages to scan.' ) );
		}

		$pages = array_map( 'intval', $pages );
		$queue = array();
		foreach ( $pages as $pid ) {
			$queue[] = array( 'id' => $pid, 'depth' => 1 );
		}

		$queue_data = array(
			'total'      => count( $queue ),
			'completed'  => 0,
			'queue'      => $queue,
			'seen'       => $pages,
			'token'      => wp_generate_password( 24, false ),
			'status'     => 'running',
			'updated_at' => time(),
		);
		update_option( 'frank_seo_background_scan_queue', $queue_data );
		delete_transient( 'frank_seo_scan_chunk_lock' );

		// Fire first async chunk (1s timeout allows TLS handshake on HTTPS sites).
		$this->dispatch_async_chunk( $queue_data['token'] );

		return rest_ensure_response( array( 'success' => true, 'total' => $queue_data['total'] ) );
	}

	/**
	 * Fire a non-blocking loopback request to process the next scan chunk.
	 *
	 * @param string $token Scan session token.
	 */
	private function dispatch_async_chunk( $token ) {
		$url = rest_url( 'frank-seo/v1/scan/process-chunk' );
		wp_remote_post( $url, array(
			'timeout'   => 1.5,
			'blocking'  => false,
			// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
			'sslverify' => apply_filters( 'https_local_ssl_verify', false ),
			'body'      => array(
				'token' => $token,
			),
		) );
	}

	/**
	 * Process a small batch of queued page IDs and return updated queue state.
	 *
	 * @param array $queue_data Current queue option array.
	 * @param int   $batch_size Number of pages to audit in this step.
	 * @return array Updated queue option array (or status=>'cancelled').
	 */
	private function run_scan_batch( $queue_data, $batch_size = 2 ) {
		if ( get_transient( 'frank_seo_scan_chunk_lock' ) ) {
			return $queue_data;
		}
		set_transient( 'frank_seo_scan_chunk_lock', 1, 45 );

		if ( function_exists( 'ignore_user_abort' ) ) {
			@ignore_user_abort( true );
		}
		if ( function_exists( 'set_time_limit' ) ) {
			// phpcs:ignore Squiz.PHP.DiscouragedFunctions.Discouraged
			@set_time_limit( 120 );
		}

		if ( empty( $queue_data['queue'] ) ) {
			$queue_data['status']     = 'completed';
			$queue_data['updated_at'] = time();
			update_option( 'frank_seo_background_scan_queue', $queue_data );
			delete_transient( 'frank_seo_scan_chunk_lock' );

			if ( function_exists( 'frank_seo_send_email_report' ) ) {
				frank_seo_send_email_report( 'manual' );
			}
			return $queue_data;
		}

		$batch = array_splice( $queue_data['queue'], 0, $batch_size );

		$scan_settings = get_option( 'frank_seo_settings', array() );
		$max_depth     = isset( $scan_settings['crawlDepth'] ) ? max( 1, min( 5, (int) $scan_settings['crawlDepth'] ) ) : 3;
		$seen          = isset( $queue_data['seen'] ) && is_array( $queue_data['seen'] ) ? $queue_data['seen'] : array();
		$auditor       = new Frank_SEO_Auditor();

		foreach ( $batch as $item ) {
			$pid   = is_array( $item ) ? (int) $item['id'] : (int) $item;
			$depth = is_array( $item ) && isset( $item['depth'] ) ? (int) $item['depth'] : 1;

			if ( $pid <= 0 ) {
				continue;
			}

			$auditor->audit_post( $pid );
			$queue_data['completed']++;

			// "Maximum Crawl Depth": follow internal links one level deeper, up to
			// the configured depth, ignoring pages we have already queued.
			if ( $depth < $max_depth ) {
				foreach ( $auditor->discover_internal_post_ids( $pid ) as $linked_id ) {
					if ( in_array( $linked_id, $seen, true ) ) {
						continue;
					}
					$seen[] = $linked_id;
					$queue_data['queue'][] = array( 'id' => $linked_id, 'depth' => $depth + 1 );
					$queue_data['total']++;
				}
			}
		}

		$queue_data['seen']       = $seen;
		$queue_data['updated_at'] = time();

		// Re-read before writing so a concurrent cancel is never overwritten.
		$latest_queue = get_option( 'frank_seo_background_scan_queue' );
		if ( empty( $latest_queue ) || ( isset( $latest_queue['token'] ) && $latest_queue['token'] !== $queue_data['token'] ) ) {
			delete_transient( 'frank_seo_scan_chunk_lock' );
			return array( 'status' => 'cancelled' );
		}

		if ( empty( $queue_data['queue'] ) ) {
			$queue_data['status'] = 'completed';
			update_option( 'frank_seo_background_scan_queue', $queue_data );
			delete_transient( 'frank_seo_scan_chunk_lock' );

			if ( function_exists( 'frank_seo_send_email_report' ) ) {
				frank_seo_send_email_report( 'manual' );
			}
		} else {
			update_option( 'frank_seo_background_scan_queue', $queue_data );
			delete_transient( 'frank_seo_scan_chunk_lock' );
		}

		return $queue_data;
	}

	public function process_scan_chunk( $request ) {
		$token = $request->get_param( 'token' );
		$queue_data = get_option( 'frank_seo_background_scan_queue' );

		if ( ! $queue_data || ! isset( $queue_data['token'] ) || $queue_data['token'] !== $token ) {
			return new WP_Error( 'unauthorized', 'Invalid token', array( 'status' => 403 ) );
		}

		$updated = $this->run_scan_batch( $queue_data, 2 );

		if ( isset( $updated['status'] ) && 'cancelled' === $updated['status'] ) {
			return rest_ensure_response( array( 'success' => true, 'status' => 'cancelled' ) );
		}

		if ( isset( $updated['status'] ) && 'running' === $updated['status'] && ! empty( $updated['queue'] ) ) {
			$this->dispatch_async_chunk( $updated['token'] );
		}

		return rest_ensure_response( array( 'success' => true, 'status' => $updated['status'] ) );
	}

	public function get_scan_progress( $request ) {
		$queue_data = get_option( 'frank_seo_background_scan_queue' );
		
		if ( ! $queue_data ) {
			return rest_ensure_response( array( 'status' => 'idle' ) );
		}

		// Check if user requested cancellation
		$action = $request->get_param( 'action' );
		if ( $action === 'cancel' ) {
			delete_option( 'frank_seo_background_scan_queue' );
			delete_transient( 'frank_seo_scan_chunk_lock' );
			return rest_ensure_response( array( 'status' => 'cancelled' ) );
		}

		// Self-healing fallback: if loopback async requests are blocked or stalled
		// (>12s since last update), advance 1 page per poll so the scan finishes
		// reliably even on hosts with disabled loopbacks or strict timeouts.
		$updated_at = isset( $queue_data['updated_at'] ) ? (int) $queue_data['updated_at'] : 0;
		if ( 'running' === ( $queue_data['status'] ?? '' ) && ! empty( $queue_data['queue'] ) && ( time() - $updated_at ) >= 12 ) {
			$queue_data = $this->run_scan_batch( $queue_data, 1 );
			if ( 'running' === ( $queue_data['status'] ?? '' ) && ! empty( $queue_data['queue'] ) ) {
				$this->dispatch_async_chunk( $queue_data['token'] );
			}
		}

		return rest_ensure_response( array(
			'status'    => $queue_data['status'],
			'total'     => isset( $queue_data['total'] ) ? (int) $queue_data['total'] : 0,
			'completed' => isset( $queue_data['completed'] ) ? (int) $queue_data['completed'] : 0,
		) );
	}

	public function get_pages_to_scan( $request ) {
		$posts = get_posts( array(
			'post_type'      => array( 'post', 'page' ),
			'post_status'    => 'publish',
			'posts_per_page' => -1,
			'fields'         => 'ids',
		) );

		return rest_ensure_response( array(
			'success' => true,
			'ids'     => array_map( 'intval', $posts ),
		) );
	}

	/**
	 * Get the current plugin settings.
	 */
	public function get_settings( $request ) {
		$settings = get_option( 'frank_seo_settings', array() );

		// Ensure all keys are populated with defaults if they don't exist
		$defaults = array(
			'xmlSitemaps'      => true,
			'enableSitemap'    => true,
			'sitemapPostTypes' => array( 'post', 'page' ),
			'sitemapTaxonomies'=> array( 'category' ),
			'sitemapEntriesPerPage' => 1000,
			'sitemapIncludeImages'  => true,
			'sitemapExcludePostIds' => '',
			'excludePatterns'  => "*/wp-admin/*\n*/wp-includes/*\n*?replytocom=*",
			'crawlDepth'       => 3,
			'crawlInterval'    => 2,
			'schedule'         => 'Monthly',
			'checkMetaData'    => true,
			'checkAltTags'     => true,
			'checkBrokenLinks' => true,
			'excludeMenus'     => true,
			'excludeFooters'   => true,
			'excludeSidebars'  => true,
			'emailRecipients'  => get_option( 'admin_email' ),
			'enableScanEmail'  => false,
			'enableScheduledEmail' => false,
			'emailFrequency'   => 'Weekly',
			'geminiApiKey'     => '',
			'aiTone'           => 'Professional',
			'localBusinessName' => '',
			'localBusinessType' => 'LocalBusiness',
			'localBusinessAddress' => '',
			'localBusinessCity' => '',
			'localBusinessZip' => '',
			'localBusinessPhone' => '',
			'enableWooCommerceSEO' => true,
			'enableLocalSEO' => true,
			'enableOpenGraph' => true,
			'enableImageSEO' => true,
			'enableAdvancedSchema' => true,
			'ga4Id' => '',
			'gscVerification' => '',
			'enableAiBotBlocker' => false,
			'aiBlockedBots'   => array(),
			'enableAutoRedirects' => true,
			'enableBreadcrumbs' => true,
		);

		$settings = wp_parse_args( $settings, $defaults );

		// Type cast variables to match javascript types exactly
		$settings['xmlSitemaps']      = (bool) $settings['xmlSitemaps'];
		$settings['enableSitemap']    = isset( $settings['enableSitemap'] ) ? (bool) $settings['enableSitemap'] : (bool) $settings['xmlSitemaps'];
		$settings['sitemapPostTypes'] = is_array( $settings['sitemapPostTypes'] ) ? array_values( array_map( 'sanitize_key', $settings['sitemapPostTypes'] ) ) : array( 'post', 'page' );
		$settings['sitemapTaxonomies']= is_array( $settings['sitemapTaxonomies'] ) ? array_values( array_map( 'sanitize_key', $settings['sitemapTaxonomies'] ) ) : array( 'category' );
		$settings['sitemapEntriesPerPage'] = max( 100, min( 2000, intval( $settings['sitemapEntriesPerPage'] ) ) );
		$settings['sitemapIncludeImages']  = (bool) $settings['sitemapIncludeImages'];
		$settings['sitemapExcludePostIds'] = sanitize_text_field( $settings['sitemapExcludePostIds'] );
		$settings['crawlDepth']       = (int) $settings['crawlDepth'];
		$settings['crawlInterval']    = (float) $settings['crawlInterval'];
		$settings['checkMetaData']    = (bool) $settings['checkMetaData'];
		$settings['checkAltTags']     = (bool) $settings['checkAltTags'];
		$settings['checkBrokenLinks'] = (bool) $settings['checkBrokenLinks'];
		$settings['excludeMenus']     = (bool) $settings['excludeMenus'];
		$settings['excludeFooters']   = (bool) $settings['excludeFooters'];
		$settings['excludeSidebars']  = (bool) $settings['excludeSidebars'];
		$settings['enableScheduledEmail'] = (bool) $settings['enableScheduledEmail'];
		$settings['emailRecipients']  = sanitize_text_field( $settings['emailRecipients'] );
		// The key is a secret. The browser only needs to know whether one is
		// stored, so it is never sent back (it used to be returned verbatim to
		// every admin screen that loaded settings).
		$stored_key                  = isset( $settings['geminiApiKey'] ) ? trim( (string) $settings['geminiApiKey'] ) : '';
		$settings['hasGeminiApiKey'] = '' !== $stored_key;
		$settings['hasAiProvider']   = (bool) apply_filters( 'frank_seo_has_active_ai_provider', $settings['hasGeminiApiKey'] );
		$settings['activeAiSummary'] = apply_filters( 'frank_seo_active_ai_summary', null );
		$settings['geminiApiKey']    = '';

		$tones           = array_keys( self::ai_tones() );
		$settings['aiTone'] = isset( $settings['aiTone'] ) && in_array( $settings['aiTone'], $tones, true ) ? $settings['aiTone'] : 'Professional';

		// What the AI features have done for this key, for the settings card.
		$settings['geminiUsage']         = self::get_gemini_usage();
		$settings['geminiStatus']        = self::get_gemini_status();
		$settings['geminiModel']         = '' !== $stored_key ? $this->get_cached_gemini_model( $stored_key ) : '';
		$settings['geminiBlockedModels'] = '' !== $stored_key ? count( $this->get_gemini_blocked_models( $stored_key ) ) : 0;
		$settings['localBusinessName'] = isset( $settings['localBusinessName'] ) ? sanitize_text_field( $settings['localBusinessName'] ) : '';
		$settings['localBusinessType'] = isset( $settings['localBusinessType'] ) ? sanitize_text_field( $settings['localBusinessType'] ) : 'LocalBusiness';
		$settings['localBusinessAddress'] = isset( $settings['localBusinessAddress'] ) ? sanitize_text_field( $settings['localBusinessAddress'] ) : '';
		$settings['localBusinessCity'] = isset( $settings['localBusinessCity'] ) ? sanitize_text_field( $settings['localBusinessCity'] ) : '';
		$settings['localBusinessZip'] = isset( $settings['localBusinessZip'] ) ? sanitize_text_field( $settings['localBusinessZip'] ) : '';
		$settings['localBusinessPhone'] = isset( $settings['localBusinessPhone'] ) ? sanitize_text_field( $settings['localBusinessPhone'] ) : '';
		
		$settings['enableWooCommerceSEO'] = (bool) $settings['enableWooCommerceSEO'];
		$settings['enableLocalSEO']       = (bool) $settings['enableLocalSEO'];
		$settings['enableOpenGraph']      = (bool) $settings['enableOpenGraph'];
		$settings['enableImageSEO']       = (bool) $settings['enableImageSEO'];
		$settings['enableAdvancedSchema'] = (bool) $settings['enableAdvancedSchema'];

		$settings['ga4Id']                = isset( $settings['ga4Id'] ) ? sanitize_text_field( $settings['ga4Id'] ) : '';
		$settings['gscVerification']      = isset( $settings['gscVerification'] ) ? sanitize_text_field( $settings['gscVerification'] ) : '';
		$settings['enableAiBotBlocker']   = (bool) $settings['enableAiBotBlocker'];
		$settings['aiBlockedBots']        = Frank_SEO_Bot_Blocker::sanitize_bot_list( $settings['aiBlockedBots'] );
		$settings['enableAutoRedirects']  = (bool) $settings['enableAutoRedirects'];
		$settings['enableBreadcrumbs']    = (bool) $settings['enableBreadcrumbs'];

		return rest_ensure_response( array(
			'success'  => true,
			'settings' => $settings,
		) );
	}

	/**
	 * Update the plugin settings.
	 */
	public function update_settings( $request ) {
		$params = $request->get_json_params();
		if ( empty( $params ) ) {
			return new WP_Error( 'invalid_data', 'No settings data provided', array( 'status' => 400 ) );
		}

		// Sanitize inputs
		$sanitized_settings = array();
		$sanitized_settings['xmlSitemaps']      = isset( $params['xmlSitemaps'] ) ? (bool) $params['xmlSitemaps'] : true;
		$sanitized_settings['enableSitemap']    = isset( $params['enableSitemap'] ) ? (bool) $params['enableSitemap'] : ( isset( $params['xmlSitemaps'] ) ? (bool) $params['xmlSitemaps'] : true );

		if ( isset( $params['sitemapPostTypes'] ) && is_array( $params['sitemapPostTypes'] ) ) {
			$sanitized_settings['sitemapPostTypes'] = array_values( array_map( 'sanitize_key', $params['sitemapPostTypes'] ) );
		} else {
			$sanitized_settings['sitemapPostTypes'] = array( 'post', 'page' );
		}

		if ( isset( $params['sitemapTaxonomies'] ) && is_array( $params['sitemapTaxonomies'] ) ) {
			$sanitized_settings['sitemapTaxonomies'] = array_values( array_map( 'sanitize_key', $params['sitemapTaxonomies'] ) );
		} else {
			$sanitized_settings['sitemapTaxonomies'] = array( 'category' );
		}

		$sanitized_settings['sitemapEntriesPerPage'] = isset( $params['sitemapEntriesPerPage'] ) ? max( 100, min( 2000, intval( $params['sitemapEntriesPerPage'] ) ) ) : 1000;
		$sanitized_settings['sitemapIncludeImages']  = isset( $params['sitemapIncludeImages'] ) ? (bool) $params['sitemapIncludeImages'] : true;
		$sanitized_settings['sitemapExcludePostIds'] = isset( $params['sitemapExcludePostIds'] ) ? sanitize_text_field( $params['sitemapExcludePostIds'] ) : '';

		$sanitized_settings['excludePatterns']  = isset( $params['excludePatterns'] ) ? sanitize_textarea_field( $params['excludePatterns'] ) : '';
		$sanitized_settings['crawlDepth']       = isset( $params['crawlDepth'] ) ? min( 5, max( 1, intval( $params['crawlDepth'] ) ) ) : 3;
		$sanitized_settings['crawlInterval']    = isset( $params['crawlInterval'] ) ? min( 5.0, max( 0.5, floatval( $params['crawlInterval'] ) ) ) : 2.0;

		$schedule = isset( $params['schedule'] ) ? sanitize_text_field( $params['schedule'] ) : 'Monthly';
		if ( ! in_array( $schedule, array( 'Disabled', 'Daily', 'Weekly', 'Monthly' ) ) ) {
			$schedule = 'Monthly';
		}
		$sanitized_settings['schedule'] = $schedule;

		$sanitized_settings['checkMetaData']    = isset( $params['checkMetaData'] ) ? (bool) $params['checkMetaData'] : true;
		$sanitized_settings['checkAltTags']     = isset( $params['checkAltTags'] ) ? (bool) $params['checkAltTags'] : true;
		$sanitized_settings['checkBrokenLinks'] = isset( $params['checkBrokenLinks'] ) ? (bool) $params['checkBrokenLinks'] : true;
		$sanitized_settings['excludeMenus']     = isset( $params['excludeMenus'] ) ? (bool) $params['excludeMenus'] : true;
		$sanitized_settings['excludeFooters']   = isset( $params['excludeFooters'] ) ? (bool) $params['excludeFooters'] : true;
		$sanitized_settings['excludeSidebars']  = isset( $params['excludeSidebars'] ) ? (bool) $params['excludeSidebars'] : true;

		$sanitized_settings['emailRecipients']  = isset( $params['emailRecipients'] ) ? sanitize_text_field( $params['emailRecipients'] ) : get_option( 'admin_email' );
		$sanitized_settings['enableScanEmail']  = isset( $params['enableScanEmail'] ) ? (bool) $params['enableScanEmail'] : false;
		$sanitized_settings['enableScheduledEmail'] = isset( $params['enableScheduledEmail'] ) ? (bool) $params['enableScheduledEmail'] : false;
		$email_frequency = isset( $params['emailFrequency'] ) ? sanitize_text_field( $params['emailFrequency'] ) : 'Weekly';
		if ( ! in_array( $email_frequency, array( 'Daily', 'Weekly', 'Monthly' ), true ) ) {
			$email_frequency = 'Weekly';
		}
		$sanitized_settings['emailFrequency'] = $email_frequency;
		// Resolved further down: an empty field means "keep the saved key",
		// because the browser never receives the stored key to send back.
		$sanitized_settings['geminiApiKey'] = '';

		$tone = isset( $params['aiTone'] ) ? sanitize_text_field( $params['aiTone'] ) : 'Professional';
		if ( ! array_key_exists( $tone, self::ai_tones() ) ) {
			$tone = 'Professional';
		}
		$sanitized_settings['aiTone'] = $tone;
		
		$sanitized_settings['localBusinessName'] = isset( $params['localBusinessName'] ) ? sanitize_text_field( $params['localBusinessName'] ) : '';
		$sanitized_settings['localBusinessType'] = isset( $params['localBusinessType'] ) ? sanitize_text_field( $params['localBusinessType'] ) : 'LocalBusiness';
		$sanitized_settings['localBusinessAddress'] = isset( $params['localBusinessAddress'] ) ? sanitize_text_field( $params['localBusinessAddress'] ) : '';
		$sanitized_settings['localBusinessCity'] = isset( $params['localBusinessCity'] ) ? sanitize_text_field( $params['localBusinessCity'] ) : '';
		$sanitized_settings['localBusinessZip'] = isset( $params['localBusinessZip'] ) ? sanitize_text_field( $params['localBusinessZip'] ) : '';
		$sanitized_settings['localBusinessPhone'] = isset( $params['localBusinessPhone'] ) ? sanitize_text_field( $params['localBusinessPhone'] ) : '';

		$sanitized_settings['enableWooCommerceSEO'] = isset( $params['enableWooCommerceSEO'] ) ? (bool) $params['enableWooCommerceSEO'] : true;
		$sanitized_settings['enableLocalSEO']       = isset( $params['enableLocalSEO'] ) ? (bool) $params['enableLocalSEO'] : true;
		$sanitized_settings['enableOpenGraph']      = isset( $params['enableOpenGraph'] ) ? (bool) $params['enableOpenGraph'] : true;
		$sanitized_settings['enableImageSEO']       = isset( $params['enableImageSEO'] ) ? (bool) $params['enableImageSEO'] : true;
		$sanitized_settings['enableAdvancedSchema'] = isset( $params['enableAdvancedSchema'] ) ? (bool) $params['enableAdvancedSchema'] : true;

		$sanitized_settings['ga4Id']                = isset( $params['ga4Id'] ) ? sanitize_text_field( $params['ga4Id'] ) : '';
		$sanitized_settings['gscVerification']      = isset( $params['gscVerification'] ) ? sanitize_text_field( $params['gscVerification'] ) : '';
		$sanitized_settings['enableAiBotBlocker']   = isset( $params['enableAiBotBlocker'] ) ? (bool) $params['enableAiBotBlocker'] : false;
		$sanitized_settings['aiBlockedBots']        = Frank_SEO_Bot_Blocker::sanitize_bot_list( isset( $params['aiBlockedBots'] ) ? $params['aiBlockedBots'] : array() );
		$sanitized_settings['enableAutoRedirects']  = isset( $params['enableAutoRedirects'] ) ? (bool) $params['enableAutoRedirects'] : true;
		$sanitized_settings['enableBreadcrumbs']    = isset( $params['enableBreadcrumbs'] ) ? (bool) $params['enableBreadcrumbs'] : true;

		// Validate a key that is being added or changed, so a typo surfaces here
		// instead of silently breaking AI titles and competitor strategies later.
		$submitted_key = isset( $params['geminiApiKey'] ) ? trim( (string) sanitize_text_field( $params['geminiApiKey'] ) ) : '';
		$clear_key     = ! empty( $params['clearGeminiApiKey'] );
		$existing      = get_option( 'frank_seo_settings', array() );
		$saved_key     = isset( $existing['geminiApiKey'] ) ? trim( (string) $existing['geminiApiKey'] ) : '';

		if ( $clear_key ) {
			$new_key = '';
		} elseif ( '' !== $submitted_key ) {
			$new_key = $submitted_key;
		} else {
			$new_key = $saved_key;
		}

		if ( '' !== $new_key && $new_key !== $saved_key ) {
			$valid_key = $this->validate_gemini_api_key( $new_key );
			if ( is_wp_error( $valid_key ) ) {
				return $valid_key;
			}
		}

		$sanitized_settings['geminiApiKey'] = $new_key;

		// A different (or removed) key invalidates the cached model, the
		// failed-model list and the counters recorded for the old key.
		if ( $new_key !== $saved_key ) {
			$this->forget_gemini_models();
			delete_option( 'frank_seo_gemini_usage' );
			delete_option( 'frank_seo_gemini_status' );
		}

		update_option( 'frank_seo_settings', $sanitized_settings );

		// Clear sitemap cache when settings are saved
		$sitemap_engine = new Frank_SEO_Sitemap();
		$sitemap_engine->clear_cache();

		// Update background cron schedule
		$this->update_cron_schedule( $sanitized_settings );

		// Flush rewrite rules so dynamic endpoints like /sitemap.xml take effect
		flush_rewrite_rules();

		// Mirror the read route: report whether a key exists, never the key.
		$response_settings                       = $sanitized_settings;
		$response_settings['hasGeminiApiKey']    = '' !== $new_key;
		$response_settings['geminiApiKey']       = '';
		$response_settings['geminiUsage']        = self::get_gemini_usage();
		$response_settings['geminiStatus']       = self::get_gemini_status();
		$response_settings['geminiModel']        = '' !== $new_key ? $this->get_cached_gemini_model( $new_key ) : '';
		$response_settings['geminiBlockedModels'] = '' !== $new_key ? count( $this->get_gemini_blocked_models( $new_key ) ) : 0;

		return rest_ensure_response( array( 'success' => true, 'settings' => $response_settings ) );
	}

	/**
	 * Option that remembers which Gemini model answered for the current key.
	 */
	const GEMINI_MODEL_OPTION = 'frank_seo_gemini_model';

	/**
	 * Models this key could not reach, so discovery stops probing them.
	 */
	const GEMINI_BLOCK_OPTION = 'frank_seo_gemini_model_block';

	/**
	 * How long a model stays skipped after a timeout or 404.
	 */
	const GEMINI_BLOCK_TTL = 6 * HOUR_IN_SECONDS;

	/**
	 * How many models one discovery run may probe, and for how long.
	 */
	const GEMINI_PROBE_LIMIT   = 3;
	const GEMINI_PROBE_TIMEOUT = 8;

	/**
	 * How many pages one bulk run may send to Gemini. Every page is a request
	 * against the owner's own quota, so the cap is deliberately small.
	 */
	const AI_BULK_LIMIT = 5;

	/**
	 * AI requests one user may make per window, on the owner's key.
	 */
	const AI_RATE_LIMIT  = 12;
	const AI_RATE_WINDOW = 600;

	/**
	 * Lowercase without assuming the mbstring extension is installed; a host
	 * without it would otherwise fatal on the keyword helper.
	 */
	private static function ai_lower( $text ) {
		return function_exists( 'mb_strtolower' ) ? mb_strtolower( (string) $text ) : strtolower( (string) $text );
	}

	/**
	 * Character count that falls back to bytes when mbstring is unavailable.
	 */
	private static function ai_length( $text ) {
		return function_exists( 'mb_strlen' ) ? mb_strlen( (string) $text ) : strlen( (string) $text );
	}

	/**
	 * Writing styles offered for AI copy.
	 */
	private static function ai_tones() {
		return array(
			'Professional' => __( 'Professional and factual', 'frank-website-seo-checker-and-audit' ),
			'Friendly'     => __( 'Friendly and conversational', 'frank-website-seo-checker-and-audit' ),
			'Persuasive'   => __( 'Persuasive and action oriented', 'frank-website-seo-checker-and-audit' ),
			'Neutral'      => __( 'Neutral and descriptive', 'frank-website-seo-checker-and-audit' ),
		);
	}

	/**
	 * Extra prompt instructions: language follows the page, tone follows settings,
	 * and the model is told not to invent facts.
	 */
	private function ai_style_instructions() {
		$settings = get_option( 'frank_seo_settings', array() );
		$tones    = self::ai_tones();
		$tone     = isset( $settings['aiTone'] ) && isset( $tones[ $settings['aiTone'] ] ) ? $settings['aiTone'] : 'Professional';

		return sprintf(
			'Writing style: %s. Write in the language the page content is written in, not necessarily English. Never invent facts, names, prices or claims that are not in the content. No clickbait.',
			$tones[ $tone ]
		);
	}

	/**
	 * Requests the plugin has sent today, so the settings screen can show how much
	 * of the key's free quota is being used. Resets at UTC midnight.
	 *
	 * @return array{count:int,date:string}
	 */
	private static function get_gemini_usage() {
		$stored = get_option( 'frank_seo_gemini_usage', array() );
		$today  = gmdate( 'Y-m-d' );

		if ( ! is_array( $stored ) || empty( $stored['date'] ) || $stored['date'] !== $today ) {
			return array( 'count' => 0, 'date' => $today );
		}

		return array( 'count' => (int) $stored['count'], 'date' => $today );
	}

	/**
	 * Count one real generation request (discovery probes are not counted).
	 */
	private static function record_gemini_usage() {
		$usage = self::get_gemini_usage();
		$usage['count']++;
		update_option( 'frank_seo_gemini_usage', $usage, false );
	}

	/**
	 * Last AI success/error, for the settings status card.
	 *
	 * @return array{last_success:int,last_error:string,last_error_at:int,model:string}
	 */
	private static function get_gemini_status() {
		$stored = get_option( 'frank_seo_gemini_status', array() );

		return array(
			'last_success'  => isset( $stored['last_success'] ) ? (int) $stored['last_success'] : 0,
			'last_error'    => isset( $stored['last_error'] ) ? (string) $stored['last_error'] : '',
			'last_error_at' => isset( $stored['last_error_at'] ) ? (int) $stored['last_error_at'] : 0,
			'model'         => isset( $stored['model'] ) ? (string) $stored['model'] : '',
		);
	}

	/**
	 * Remember the outcome of the last real generation request.
	 *
	 * @param bool   $ok      Whether the request succeeded.
	 * @param string $message Readable error text when it failed.
	 * @param string $model   Model that answered or failed.
	 */
	private static function record_gemini_status( $ok, $message = '', $model = '' ) {
		$status = self::get_gemini_status();

		if ( $ok ) {
			$status['last_success']  = time();
			$status['last_error']    = '';
			$status['last_error_at'] = 0;
		} else {
			$status['last_error']    = (string) $message;
			$status['last_error_at'] = time();
		}

		if ( '' !== $model ) {
			$status['model'] = (string) $model;
		}

		update_option( 'frank_seo_gemini_status', $status, false );
	}

	/**
	 * Refuse a burst of AI requests before they spend the owner's quota.
	 *
	 * @return true|WP_Error True when the caller may continue.
	 */
	private function ai_rate_limit_error() {
		$key   = 'frank_seo_ai_rate_' . get_current_user_id();
		$count = (int) get_transient( $key );

		if ( $count >= self::AI_RATE_LIMIT ) {
			return new WP_Error(
				'ai_rate_limited',
				__( 'Too many AI requests in a short time. Wait a few minutes and try again.', 'frank-website-seo-checker-and-audit' ),
				array( 'status' => 429 )
			);
		}

		set_transient( $key, $count + 1, self::AI_RATE_WINDOW );

		return true;
	}

	/**
	 * Fingerprint of a key, so a cached model is dropped when the key changes.
	 */
	private function gemini_key_hash( $api_key ) {
		return md5( $api_key );
	}

	/**
	 * The model already proven to answer for this key, if we have one.
	 *
	 * @return string Model name, or '' when discovery is needed.
	 */
	private function get_cached_gemini_model( $api_key ) {
		$cached = get_option( self::GEMINI_MODEL_OPTION, array() );

		if (
			is_array( $cached ) &&
			! empty( $cached['model'] ) &&
			isset( $cached['key_hash'] ) &&
			$cached['key_hash'] === $this->gemini_key_hash( $api_key )
		) {
			return (string) $cached['model'];
		}

		return '';
	}

	/**
	 * Remember the model that answered, so later requests skip discovery.
	 */
	private function remember_gemini_model( $api_key, $model ) {
		update_option(
			self::GEMINI_MODEL_OPTION,
			array(
				'model'    => (string) $model,
				'key_hash' => $this->gemini_key_hash( $api_key ),
			),
			false
		);
	}

	/**
	 * Models that recently failed for this key, still inside their block window.
	 *
	 * @return array Model name => expiry timestamp.
	 */
	private function get_gemini_blocked_models( $api_key ) {
		$stored = get_option( self::GEMINI_BLOCK_OPTION, array() );

		if (
			! is_array( $stored ) ||
			empty( $stored['models'] ) ||
			! isset( $stored['key_hash'] ) ||
			$stored['key_hash'] !== $this->gemini_key_hash( $api_key )
		) {
			return array();
		}

		$now     = time();
		$blocked = array();

		foreach ( (array) $stored['models'] as $model => $expires ) {
			if ( (int) $expires > $now ) {
				$blocked[ (string) $model ] = (int) $expires;
			}
		}

		return $blocked;
	}

	/**
	 * Write the skip list for this key, dropping the option when it is empty.
	 */
	private function save_gemini_blocked_models( $api_key, $models ) {
		if ( empty( $models ) ) {
			delete_option( self::GEMINI_BLOCK_OPTION );

			return;
		}

		update_option(
			self::GEMINI_BLOCK_OPTION,
			array(
				'key_hash' => $this->gemini_key_hash( $api_key ),
				'models'   => $models,
			),
			false
		);
	}

	/**
	 * Skip a model for a while: it timed out or Google says it does not exist.
	 */
	private function block_gemini_model( $api_key, $model ) {
		$blocked = $this->get_gemini_blocked_models( $api_key );

		$blocked[ (string) $model ] = time() + self::GEMINI_BLOCK_TTL;

		$this->save_gemini_blocked_models( $api_key, $blocked );
	}

	/**
	 * A blocked model answered after all: let it back into discovery.
	 */
	private function unblock_gemini_model( $api_key, $model ) {
		$blocked = $this->get_gemini_blocked_models( $api_key );

		if ( ! isset( $blocked[ (string) $model ] ) ) {
			return;
		}

		unset( $blocked[ (string) $model ] );

		$this->save_gemini_blocked_models( $api_key, $blocked );
	}

	/**
	 * A model answered: clear any skip entry for it and cache it when nothing is
	 * cached yet, so the next request skips discovery.
	 */
	private function mark_gemini_model_working( $api_key, $model ) {
		$this->unblock_gemini_model( $api_key, $model );

		if ( '' === $this->get_cached_gemini_model( $api_key ) ) {
			$this->remember_gemini_model( $api_key, $model );
		}
	}

	/**
	 * Drop the remembered model and the failed-model list (key changed or reset).
	 */
	private function forget_gemini_models() {
		delete_option( self::GEMINI_MODEL_OPTION );
		delete_option( self::GEMINI_BLOCK_OPTION );
	}

	/**
	 * Ask Google which flash models this key may use, best candidate first.
	 *
	 * Nothing is hardcoded: when Google retires a model the next request simply
	 * picks whatever the key is still allowed to call.
	 *
	 * @return array|WP_Error Model names without the "models/" prefix.
	 */
	private function list_gemini_flash_models( $api_key ) {
		$response = wp_remote_get(
			'https://generativelanguage.googleapis.com/v1beta/models?pageSize=200',
			array(
				'timeout' => 20,
				'headers' => array( 'x-goog-api-key' => $api_key ),
			)
		);

		if ( is_wp_error( $response ) ) {
			return $response;
		}

		$status = (int) wp_remote_retrieve_response_code( $response );
		$body   = json_decode( wp_remote_retrieve_body( $response ), true );

		if ( 200 !== $status ) {
			$google_msg = isset( $body['error']['message'] ) ? rtrim( (string) $body['error']['message'], ". \t\n\r" ) : '';
			$code       = in_array( $status, array( 400, 401, 403 ), true ) ? 'invalid_gemini_api_key' : 'gemini_models_error';

			return new WP_Error(
				$code,
				$google_msg ? $google_msg : __( 'Google did not return a model list.', 'frank-website-seo-checker-and-audit' ),
				array( 'status' => $status )
			);
		}

		$models  = array();
		$entries = isset( $body['models'] ) && is_array( $body['models'] ) ? $body['models'] : array();

		foreach ( $entries as $entry ) {
			$name = isset( $entry['name'] ) ? (string) $entry['name'] : '';

			if ( 0 !== strpos( $name, 'models/gemini-' ) ) {
				continue;
			}

			$name = substr( $name, strlen( 'models/' ) );

			// Text flash models only: image, audio and TTS variants cannot
			// write SEO copy.
			if ( false === strpos( $name, 'flash' ) ) {
				continue;
			}

			foreach ( array( 'image', 'tts', 'audio', 'transcribe', 'live', 'omni', 'embed' ) as $unusable ) {
				if ( false !== strpos( $name, $unusable ) ) {
					continue 2;
				}
			}

			$methods = isset( $entry['supportedGenerationMethods'] ) ? (array) $entry['supportedGenerationMethods'] : array();

			if ( ! in_array( 'generateContent', $methods, true ) ) {
				continue;
			}

			$models[] = $name;
		}

		if ( empty( $models ) ) {
			return new WP_Error(
				'no_gemini_model',
				__( 'This key has no Gemini flash model available.', 'frank-website-seo-checker-and-audit' ),
				array( 'status' => 502 )
			);
		}

		usort( $models, array( $this, 'compare_gemini_models' ) );

		return $models;
	}

	/**
	 * Prefer stable pinned flash models, newest first; previews and aliases last.
	 */
	private function compare_gemini_models( $a, $b ) {
		$rank = function( $name ) {
			$penalty = 0;
			if ( false !== strpos( $name, 'preview' ) ) {
				$penalty += 2;
			}
			if ( false !== strpos( $name, 'latest' ) ) {
				$penalty += 2;
			}
			if ( false !== strpos( $name, 'lite' ) ) {
				$penalty += 1;
			}

			$version = 0;
			if ( preg_match( '/gemini-(\d+)(?:\.(\d+))?/', $name, $m ) ) {
				$version = (int) $m[1] * 100 + ( isset( $m[2] ) ? (int) $m[2] : 0 );
			}

			return array( $penalty, -$version );
		};

		$rank_a = $rank( $a );
		$rank_b = $rank( $b );

		if ( $rank_a[0] !== $rank_b[0] ) {
			return $rank_a[0] <=> $rank_b[0];
		}

		return $rank_a[1] <=> $rank_b[1];
	}

	/**
	 * POST one generateContent call to a specific model.
	 *
	 * @param string $api_key Key to authenticate with.
	 * @param string $model   Model name without the "models/" prefix.
	 * @param array  $payload Request body.
	 * @param int    $timeout Seconds to wait.
	 * @return array|WP_Error Raw HTTP response.
	 */
	private function gemini_post_model( $api_key, $model, $payload, $timeout = 30 ) {
		return wp_remote_post(
			'https://generativelanguage.googleapis.com/v1beta/models/' . $model . ':generateContent',
			array(
				// Thinking models can take a while on a full prompt.
				'timeout' => $timeout,
				'headers' => array(
					'Content-Type'   => 'application/json',
					'x-goog-api-key' => $api_key,
				),
				'body'    => wp_json_encode( $payload ),
			)
		);
	}

	/**
	 * Find a model that actually answers for this key, and cache it.
	 *
	 * @return string|WP_Error Model name, or why nothing worked.
	 */
	private function discover_gemini_model( $api_key ) {
		$models = $this->list_gemini_flash_models( $api_key );

		if ( is_wp_error( $models ) ) {
			return $models;
		}

		$blocked = $this->get_gemini_blocked_models( $api_key );

		// If every model is skipped the AI features would stay off for the whole
		// TTL (a run of local network failures does that), so start over.
		if ( count( $blocked ) >= count( $models ) ) {
			$this->save_gemini_blocked_models( $api_key, array() );
			$blocked = array();
		}

		// Models to leave alone: those already known to fail, plus any that fail
		// while probing below.
		$skip  = array_fill_keys( array_keys( $blocked ), true );
		$probe = array(
			'contents'         => array( array( 'parts' => array( array( 'text' => 'ping' ) ) ) ),
			'generationConfig' => array( 'maxOutputTokens' => 1 ),
		);
		$tried = 0;

		// Listed models are not all usable: some answer 404 and some never answer
		// at all. Probe the newest few that are not skipped, keep the first that
		// responds, and remember the dead ones so the next request stays fast.
		foreach ( $models as $model ) {
			if ( isset( $skip[ $model ] ) ) {
				continue;
			}

			if ( $tried >= self::GEMINI_PROBE_LIMIT ) {
				break;
			}

			$tried++;
			$response = $this->gemini_post_model( $api_key, $model, $probe, self::GEMINI_PROBE_TIMEOUT );

			if ( is_wp_error( $response ) ) {
				// Timed out or the connection died: this is the model that hangs.
				$skip[ $model ] = true;
				$this->block_gemini_model( $api_key, $model );
				continue;
			}

			$status = (int) wp_remote_retrieve_response_code( $response );

			if ( 429 === $status ) {
				// The model itself is fine, the key is out of quota: let the real
				// request report that, and neither cache nor skip anything.
				return $model;
			}

			if ( 200 === $status ) {
				$this->mark_gemini_model_working( $api_key, $model );

				return $model;
			}

			$skip[ $model ] = true;

			if ( 404 === $status ) {
				// Retired, or not enabled for this key.
				$this->block_gemini_model( $api_key, $model );
			}
		}

		// Nothing answered. Hand the real request the best ranked model we did not
		// just watch fail, so the error it reports is Google's, not ours.
		foreach ( $models as $model ) {
			if ( ! isset( $skip[ $model ] ) ) {
				return $model;
			}
		}

		return new WP_Error(
			'gemini_no_model',
			__( 'No Gemini model answered this key. Google may be rate limiting the request; try again in a few minutes.', 'frank-website-seo-checker-and-audit' ),
			array( 'status' => 504 )
		);
	}

	/**
	 * Send a generateContent request with the cached model, discovering one first
	 * when there is none yet.
	 *
	 * @param string $api_key Key to authenticate with.
	 * @param array  $payload Request body (contents, generationConfig, ...).
	 * @return array|WP_Error Raw HTTP response of the model that answered.
	 */
	private function gemini_generate_content( $api_key, $payload ) {
		$model = $this->get_cached_gemini_model( $api_key );

		if ( '' === $model ) {
			$model = $this->discover_gemini_model( $api_key );

			if ( is_wp_error( $model ) ) {
				return $model;
			}
		}

		$response = $this->gemini_post_model( $api_key, $model, $payload );
		$status   = is_wp_error( $response ) ? 0 : (int) wp_remote_retrieve_response_code( $response );

		// The chosen model is retired (404), overloaded (503) or silent: skip it,
		// rediscover and retry once with whatever replaces it.
		if ( 0 === $status || in_array( $status, array( 404, 503 ), true ) ) {
			$this->block_gemini_model( $api_key, $model );
			delete_option( self::GEMINI_MODEL_OPTION );

			$replacement = $this->discover_gemini_model( $api_key );

			if ( is_wp_error( $replacement ) ) {
				// Report the failure we actually have.
				return $response;
			}

			$retry = $this->gemini_post_model( $api_key, $replacement, $payload );

			if ( is_wp_error( $retry ) ) {
				return $retry;
			}

			$response = $retry;
			$model    = $replacement;
		}

		// A model that answered is worth keeping, even one discovery could not
		// confirm earlier (quota or network hiccups during the probe).
		if ( ! is_wp_error( $response ) && 200 === (int) wp_remote_retrieve_response_code( $response ) ) {
			$this->mark_gemini_model_working( $api_key, $model );
			self::record_gemini_usage();
			self::record_gemini_status( true, '', $model );
		} elseif ( ! is_wp_error( $response ) ) {
			$status_code = (int) wp_remote_retrieve_response_code( $response );
			self::record_gemini_status( false, $this->gemini_error_text( $status_code, wp_remote_retrieve_body( $response ) ), $model );
		} else {
			self::record_gemini_status( false, $response->get_error_message(), $model );
		}

		return $response;
	}

	/**
	 * Readable error text for a failed Gemini HTTP response.
	 *
	 * A free key runs out of quota constantly, and Google's raw body for that is
	 * a wall of text, so say it in one line instead.
	 *
	 * @param int    $status HTTP status from Google.
	 * @param string $body   Raw response body.
	 * @return string Message safe to show in the editor or admin UI.
	 */
	private function gemini_error_text( $status, $body ) {
		if ( 429 === (int) $status ) {
			$limit = '';

			if ( preg_match( '/limit:\s*([\d,]+)/i', $body, $matches ) ) {
				$limit = str_replace( ',', '', $matches[1] );
			}

			$unit = 'day';

			if ( preg_match( '/per\s+(second|minute|hour|day|month)/i', $body, $matches ) ) {
				$unit = strtolower( $matches[1] );
			}

			if ( '' !== $limit ) {
				return sprintf(
					/* translators: 1: number of requests allowed, 2: time unit such as day or minute. */
					__( 'Gemini free-tier limit reached (%1$s requests/%2$s). Wait for the quota to reset or add billing to this key.', 'frank-website-seo-checker-and-audit' ),
					$limit,
					$unit
				);
			}

			return __( 'Gemini free-tier limit reached for this key. Wait for the quota to reset or add billing to this key.', 'frank-website-seo-checker-and-audit' );
		}

		$error = json_decode( $body, true );

		if ( isset( $error['error']['message'] ) ) {
			return (string) $error['error']['message'];
		}

		return __( 'Gemini could not complete this request. Try again in a moment.', 'frank-website-seo-checker-and-audit' );
	}

	/**
	 * Confirm Gemini accepts an API key before it is stored.
	 *
	 * Discovery sends a one-token probe, so this proves the key and leaves a
	 * working model cached for the AI features.
	 *
	 * @param string $api_key Key to test.
	 * @return true|WP_Error True when accepted, WP_Error with a readable reason.
	 */
	private function validate_gemini_api_key( $api_key ) {
		$model = $this->discover_gemini_model( $api_key );

		if ( ! is_wp_error( $model ) ) {
			return true;
		}

		if ( 'invalid_gemini_api_key' === $model->get_error_code() ) {
			return new WP_Error(
				'invalid_gemini_api_key',
				sprintf(
					/* translators: %s: error message returned by Google. */
					__( 'Google rejected this Gemini API key: %s. Copy the key again from Google AI Studio and save. Your other settings were not saved.', 'frank-website-seo-checker-and-audit' ),
					$model->get_error_message()
				),
				array( 'status' => 400 )
			);
		}

		return new WP_Error(
			'gemini_key_unverified',
			sprintf(
				/* translators: %s: error message returned by Google. */
				__( 'Could not verify the Gemini key: %s. Your other settings were not saved.', 'frank-website-seo-checker-and-audit' ),
				$model->get_error_message()
			),
			array( 'status' => 502 )
		);
	}

	/**
	 * Reset the plugin by deleting all data and options.
	 */
	public function reset_plugin( $request ) {
		global $wpdb;
		
		$table_pages = $wpdb->prefix . 'frank_audit_pages';
		$table_issues = $wpdb->prefix . 'frank_audit_issues';
		$table_links = $wpdb->prefix . 'frank_audit_links';
		$table_history = $wpdb->prefix . 'frank_audit_history';
		$table_redirects = $wpdb->prefix . 'frank_seo_redirects';
		$table_404 = $wpdb->prefix . 'frank_seo_404_logs';

		// Empty all tables
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$wpdb->query( "TRUNCATE TABLE $table_pages" );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$wpdb->query( "TRUNCATE TABLE $table_issues" );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$wpdb->query( "TRUNCATE TABLE $table_links" );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$wpdb->query( "TRUNCATE TABLE $table_history" );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$wpdb->query( "TRUNCATE TABLE $table_redirects" );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$wpdb->query( "TRUNCATE TABLE $table_404" );

		// Delete options
		delete_option( 'frank_seo_settings' );
		delete_option( 'frank_seo_db_version' );
		delete_option( 'frank_seo_gemini_usage' );
		delete_option( 'frank_seo_gemini_status' );
		$this->forget_gemini_models();

		// Clear scheduled cron jobs
		wp_clear_scheduled_hook( 'frank_seo_scheduled_scan' );

		// Delete all post meta data created by the plugin
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$wpdb->query( "DELETE FROM {$wpdb->postmeta} WHERE meta_key LIKE '\_frank\_seo\_%'" );

		// Clear sitemap and AI result transient caches
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$wpdb->query( "DELETE FROM {$wpdb->options} WHERE option_name LIKE '\_transient\_frank\_seo\_sm\_%' OR option_name LIKE '\_transient\_timeout\_frank\_seo\_sm\_%' OR option_name LIKE '\_transient\_frank\_seo\_ai\_%' OR option_name LIKE '\_transient\_timeout\_frank\_seo\_ai\_%'" );

		if ( class_exists( 'Frank_SEO_Sitemap' ) ) {
			// clear_cache() is an instance method; the old static call to a
			// non-existent clear_sitemap_cache() fataled here after the tables
			// had already been truncated.
			$sitemap_engine = new Frank_SEO_Sitemap();
			$sitemap_engine->clear_cache();
		}

		// Re-initialize default options so all components and sitemaps function immediately with clean settings
		$default_settings = array(
			'xmlSitemaps'           => true,
			'enableSitemap'         => true,
			'sitemapPostTypes'      => array( 'post', 'page' ),
			'sitemapTaxonomies'     => array( 'category' ),
			'sitemapEntriesPerPage' => 1000,
			'sitemapIncludeImages'  => true,
			'sitemapExcludePostIds' => '',
			'excludePatterns'       => "*/wp-admin/*\n*/wp-includes/*\n*?replytocom=*",
			'crawlDepth'            => 3,
			'crawlInterval'         => 2,
			'schedule'              => 'Monthly',
			'checkMetaData'         => true,
			'checkAltTags'          => true,
			'checkBrokenLinks'      => false,
			'excludeMenus'          => true,
			'excludeFooters'        => true,
			'excludeSidebars'       => true,
			'emailRecipients'       => get_option( 'admin_email' ),
			'enableScanEmail'       => false,
			'enableScheduledEmail'  => false,
			'geminiApiKey'          => '',
			'aiTone'                => 'Professional',
			'localBusinessName'     => '',
			'localBusinessType'     => 'LocalBusiness',
			'localBusinessAddress'  => '',
			'localBusinessCity'     => '',
			'localBusinessZip'      => '',
			'localBusinessPhone'    => '',
			'enableWooCommerceSEO'  => true,
			'enableLocalSEO'        => true,
			'enableOpenGraph'       => true,
			'enableImageSEO'        => true,
			'enableAdvancedSchema'  => true,
			'ga4Id'                 => '',
			'gscVerification'       => '',
			'enableAiBotBlocker'    => false,
			'aiBlockedBots'         => array(),
			'enableAutoRedirects'   => true,
			'enableBreadcrumbs'     => true,
		);
		update_option( 'frank_seo_settings', $default_settings );

		// Flush rewrite rules to ensure clean sitemap endpoints
		flush_rewrite_rules();

		return rest_ensure_response( array( 'success' => true, 'message' => 'Plugin reset successfully. Fresh defaults restored.' ) );
	}

	public function scan_complete_report( $request ) {
		if ( function_exists( 'frank_seo_send_email_report' ) ) {
			$sent = frank_seo_send_email_report( 'manual' );
			return rest_ensure_response( array( 'success' => true, 'email_sent' => $sent ) );
		}
		return rest_ensure_response( array( 'success' => false, 'message' => 'Email reporter function missing.' ) );
	}

	private function update_cron_schedule( $settings ) {
		// Clear existing scheduled hooks
		wp_clear_scheduled_hook( 'frank_seo_scheduled_scan' );
		wp_clear_scheduled_hook( 'frank_seo_scheduled_email' );

		if ( isset( $settings['schedule'] ) && $settings['schedule'] !== 'Disabled' ) {
			$frequency = strtolower( $settings['schedule'] ); // 'daily', 'weekly', 'monthly'
			wp_schedule_event( time() + 300, $frequency, 'frank_seo_scheduled_scan' );
		}

		if ( ! empty( $settings['enableScheduledEmail'] ) ) {
			$email_freq = isset( $settings['emailFrequency'] ) ? strtolower( $settings['emailFrequency'] ) : 'weekly';
			if ( ! in_array( $email_freq, array( 'daily', 'weekly', 'monthly' ), true ) ) {
				$email_freq = 'weekly';
			}
			wp_schedule_event( time() + 360, $email_freq, 'frank_seo_scheduled_email' );
		}
	}

	/**
	 * Get all redirects.
	 */
	public function get_redirects( $request ) {
		global $wpdb;
		$table_redirects = $wpdb->prefix . 'frank_seo_redirects';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$redirects = $wpdb->get_results( "SELECT * FROM $table_redirects ORDER BY created_at DESC", ARRAY_A );

		return rest_ensure_response( array(
			'success'   => true,
			'redirects' => $redirects,
		) );
	}

	/**
	 * Save/Create a redirect rule.
	 */
	public function save_redirect( $request ) {
		global $wpdb;
		$table_redirects = $wpdb->prefix . 'frank_seo_redirects';

		$id       = absint( $request->get_param( 'id' ) );
		$raw_from = trim( sanitize_text_field( $request->get_param( 'url_from' ) ) );
		// If a full URL (or /http://...) was pasted into Source Path, extract just
		// the path and strip the WordPress home subdirectory so it matches requests.
		$raw_from = ltrim( $raw_from, '/' );
		if ( preg_match( '#^https?://#i', $raw_from ) ) {
			$parsed_from = wp_parse_url( $raw_from );
			$raw_from    = isset( $parsed_from['path'] ) ? $parsed_from['path'] : '';
		}
		$raw_from  = '/' . ltrim( $raw_from, '/' );
		$site_path = wp_parse_url( home_url(), PHP_URL_PATH );
		if ( ! empty( $site_path ) && '/' !== $site_path && 0 === strpos( $raw_from, $site_path ) ) {
			$raw_from = '/' . ltrim( substr( $raw_from, strlen( $site_path ) ), '/' );
		}
		$url_from = $raw_from;
		$url_to   = sanitize_text_field( $request->get_param( 'url_to' ) );
		$status   = absint( $request->get_param( 'status' ) ) ?: 301;

		if ( ! in_array( $status, array( 301, 302, 307 ) ) ) {
			$status = 301;
		}

		if ( empty( $url_from ) || empty( $url_to ) ) {
			return new WP_Error( 'invalid_data', 'Source and Target URLs cannot be empty', array( 'status' => 400 ) );
		}

		// Never let a rule redirect a WordPress core path: it locks the owner out
		// of their own dashboard with no way back except the database.
		$reserved      = array( 'wp-admin', 'wp-login.php', 'wp-json', 'wp-content', 'wp-includes', 'xmlrpc.php' );
		$segments      = explode( '/', ltrim( $url_from, '/' ) );
		$first_segment = strtolower( (string) $segments[0] );

		if ( in_array( $first_segment, $reserved, true ) ) {
			return new WP_Error( 'reserved_path', 'That source path is reserved by WordPress and cannot be redirected.', array( 'status' => 400 ) );
		}

		if ( untrailingslashit( $url_from ) === untrailingslashit( $url_to ) ) {
			return new WP_Error( 'redirect_loop', 'Source and Target cannot be the same path.', array( 'status' => 400 ) );
		}

		if ( $id > 0 ) {
			// Update existing redirect
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
			$wpdb->update(
				$table_redirects,
				array(
					'url_from' => $url_from,
					'url_to'   => $url_to,
					'status'   => $status,
				),
				array( 'id' => $id )
			);
		} else {
			// Check if source path already has a redirect rule to prevent duplicates
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
			$exists = $wpdb->get_var( $wpdb->prepare( "SELECT id FROM $table_redirects WHERE url_from = %s", $url_from ) );
			if ( $exists ) {
				return new WP_Error( 'duplicate_rule', 'A redirect rule for this source path already exists.', array( 'status' => 400 ) );
			}

			// Insert new redirect rule
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			$wpdb->insert(
				$table_redirects,
				array(
					'url_from'   => $url_from,
					'url_to'     => $url_to,
					'status'     => $status,
					'hits'       => 0,
					'created_at' => current_time( 'mysql' ),
				)
			);
			$id = $wpdb->insert_id;
		}

		return rest_ensure_response( array(
			'success' => true,
			'id'      => $id,
			'message' => 'Redirect rule saved successfully.',
		) );
	}

	/**
	 * Delete a redirect rule.
	 */
	public function delete_redirect( $request ) {
		global $wpdb;
		$id = absint( $request->get_param( 'id' ) );
		$table_redirects = $wpdb->prefix . 'frank_seo_redirects';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$deleted = $wpdb->delete( $table_redirects, array( 'id' => $id ) );

		if ( ! $deleted ) {
			return new WP_Error( 'not_found', 'Redirect rule not found.', array( 'status' => 404 ) );
		}

		return rest_ensure_response( array(
			'success' => true,
			'message' => 'Redirect rule deleted successfully.',
		) );
	}

	/**
	 * Get all 404 logs.
	 */
	public function get_404_logs( $request ) {
		global $wpdb;
		$table_404 = $wpdb->prefix . 'frank_seo_404_logs';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$logs = $wpdb->get_results( "SELECT * FROM $table_404 ORDER BY last_hit DESC LIMIT 500", ARRAY_A );

		return rest_ensure_response( array(
			'success' => true,
			'logs'    => $logs,
		) );
	}

	/**
	 * Delete a 404 log entry.
	 */
	public function delete_404_log( $request ) {
		global $wpdb;
		$id = absint( $request->get_param( 'id' ) );
		$table_404 = $wpdb->prefix . 'frank_seo_404_logs';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$deleted = $wpdb->delete( $table_404, array( 'id' => $id ) );

		if ( ! $deleted ) {
			return new WP_Error( 'not_found', 'Log entry not found.', array( 'status' => 404 ) );
		}

		return rest_ensure_response( array(
			'success' => true,
			'message' => 'Log entry deleted successfully.',
		) );
	}

	/**
	 * Clear all 404 logs.
	 */
	public function clear_404_logs( $request ) {
		global $wpdb;
		$table_404 = $wpdb->prefix . 'frank_seo_404_logs';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$wpdb->query( "TRUNCATE TABLE $table_404" );

		return rest_ensure_response( array(
			'success' => true,
			'message' => 'All 404 logs cleared.',
		) );
	}

	/**
	 * Run an SEO audit against a competitor's URL.
	 */
	public function run_competitor_audit( $request ) {
		$url = esc_url_raw( $request->get_param( 'url' ) );
		if ( empty( $url ) ) {
			return new WP_Error( 'invalid_url', 'URL cannot be empty', array( 'status' => 400 ) );
		}

		// SSRF guard. The audit follows redirects and pings every link it finds,
		// so an unvalidated URL is an internal-network probe (127.0.0.1, 10.x,
		// 169.254.169.254 metadata, etc). wp_http_validate_url() rejects those.
		if ( ! wp_http_validate_url( $url ) ) {
			return new WP_Error( 'invalid_url', 'Please enter a public http(s) URL.', array( 'status' => 400 ) );
		}

		require_once FRANK_SEO_AUDIT_DIR . 'includes/class-frank-seo-auditor.php';
		$auditor = new Frank_SEO_Auditor();
		$result = $auditor->audit_external_url( $url );

		if ( ! $result['success'] ) {
			return new WP_Error( 'audit_failed', $result['message'], array( 'status' => 500 ) );
		}

		return rest_ensure_response( $result );
	}

	/**
	 * Dispatch an AI prompt through an external provider extension hook (e.g. Frank SEO Pro)
	 * when one is active, falling back to null so built-in Gemini runs unchanged.
	 *
	 * @param string $prompt      Prompt text.
	 * @param bool   $expect_json Whether JSON output is expected.
	 * @return string|WP_Error|null Raw text on match, WP_Error on upstream error, or null to use built-in Gemini.
	 */
	private function dispatch_external_ai_prompt( $prompt, $expect_json = true ) {
		$external = apply_filters(
			'frank_seo_ai_generate',
			null,
			array(
				'prompt'      => $prompt,
				'expect_json' => (bool) $expect_json,
			)
		);

		if ( null === $external ) {
			return null;
		}

		if ( is_wp_error( $external ) ) {
			$code = $external->get_error_code();
			if ( 'ai_quota' === $code ) {
				return new WP_Error( 'gemini_quota', $external->get_error_message(), array( 'status' => 429 ) );
			}
			return $external;
		}

		if ( is_array( $external ) && isset( $external['text'] ) ) {
			return trim( (string) $external['text'] );
		}

		return new WP_Error( 'gemini_empty', __( 'The AI provider returned no text. Try again.', 'frank-website-seo-checker-and-audit' ), array( 'status' => 502 ) );
	}

	/**
	 * Turn a competitor audit into concrete next steps with the owner's own key.
	 *
	 * The "Beat-Them Strategy" column used to be a fixed lookup table keyed on
	 * issue type, which is why calling it AI was wrong. This asks a model, using
	 * the competitor's measured issues and the owner's own average score.
	 */
	public function generate_competitor_strategy( $request ) {
		$settings     = get_option( 'frank_seo_settings', array() );
		$api_key      = isset( $settings['geminiApiKey'] ) ? sanitize_text_field( $settings['geminiApiKey'] ) : '';
		$has_external = (bool) apply_filters( 'frank_seo_has_active_ai_provider', false );

		if ( empty( $api_key ) && ! $has_external ) {
			return new WP_Error( 'missing_api_key', 'Add your own Gemini API key in Settings to generate a strategy.', array( 'status' => 400 ) );
		}

		$limited = $this->ai_rate_limit_error();
		if ( is_wp_error( $limited ) ) {
			return $limited;
		}

		$competitor_url = esc_url_raw( $request->get_param( 'url' ) );
		if ( empty( $competitor_url ) || ! wp_http_validate_url( $competitor_url ) ) {
			return new WP_Error( 'invalid_url', 'Please run a competitor audit first.', array( 'status' => 400 ) );
		}

		$issues    = $request->get_param( 'issues' );
		$own_score = $request->get_param( 'own_score' );
		$own_score = is_numeric( $own_score ) ? max( 0, min( 100, (int) $own_score ) ) : null;

		// Keep the prompt small and bounded: a competitor page can have dozens of
		// notices and the model only needs the shape of the problem.
		$lines = array();
		if ( is_array( $issues ) ) {
			foreach ( array_slice( $issues, 0, 20 ) as $issue ) {
				if ( ! is_array( $issue ) ) {
					continue;
				}
				$type    = isset( $issue['type'] ) ? sanitize_text_field( $issue['type'] ) : '';
				$details = isset( $issue['details'] ) ? sanitize_text_field( $issue['details'] ) : '';
				if ( '' === $type ) {
					continue;
				}
				$lines[] = '- ' . $type . ': ' . $details;
			}
		}

		$prompt = sprintf(
			"You are an SEO consultant. A competitor page was crawled and produced the issues below. Our own site averages %s%% across its audited pages.\n\nCompetitor URL: %s\nCompetitor issues:\n%s\n\nGive at most 5 specific actions this site owner can take to outrank that page. Each action must be concrete, checkable by a human, and about content, on-page markup or internal linking - never paid links or anything that violates search engine guidelines.\n\n%s\n\nReturn JSON: {\"steps\":[{\"title\":\"short imperative\",\"action\":\"1-2 sentences of what to do\",\"impact\":\"High|Medium|Low\"}]}. No markdown fences.",
			null === $own_score ? 'an unknown' : (string) $own_score,
			$competitor_url,
			empty( $lines ) ? '- none detected' : implode( "\n", $lines ),
			$this->ai_style_instructions()
		);

		$text = $this->dispatch_external_ai_prompt( $prompt, true );

		if ( is_wp_error( $text ) ) {
			return $text;
		}

		if ( null === $text ) {
			$result = $this->gemini_generate_content(
				$api_key,
				array(
					'contents'         => array(
						array(
							'parts' => array(
								array( 'text' => $prompt ),
							),
						),
					),
					'generationConfig' => array( 'responseMimeType' => 'application/json' ),
				)
			);

			if ( is_wp_error( $result ) ) {
				return new WP_Error( 'gemini_error', $result->get_error_message(), array( 'status' => 500 ) );
			}

			$response = $result;

			$status_code = wp_remote_retrieve_response_code( $response );
			$body        = wp_remote_retrieve_body( $response );

			if ( 200 !== $status_code ) {
				return new WP_Error(
					'gemini_error',
					$this->gemini_error_text( $status_code, $body ),
					array( 'status' => 429 === (int) $status_code ? 429 : 502 )
				);
			}

			$data = json_decode( $body, true );
			$text = isset( $data['candidates'][0]['content']['parts'][0]['text'] ) ? trim( $data['candidates'][0]['content']['parts'][0]['text'] ) : '';
		}

		// Models still wrap JSON in fences now and then.
		$text = preg_replace( '/^```(?:json)?\s*|\s*```$/i', '', $text );

		$parsed = json_decode( $text, true );
		if ( ! is_array( $parsed ) || empty( $parsed['steps'] ) || ! is_array( $parsed['steps'] ) ) {
			return new WP_Error( 'gemini_invalid_format', __( 'The active AI provider returned an unexpected format. Try again.', 'frank-website-seo-checker-and-audit' ), array( 'status' => 502 ) );
		}

		$steps = array();
		foreach ( array_slice( $parsed['steps'], 0, 5 ) as $step ) {
			if ( ! is_array( $step ) ) {
				continue;
			}
			$title  = isset( $step['title'] ) ? sanitize_text_field( $step['title'] ) : '';
			$action = isset( $step['action'] ) ? sanitize_textarea_field( $step['action'] ) : '';
			if ( '' === $title || '' === $action ) {
				continue;
			}
			$impact = isset( $step['impact'] ) ? sanitize_text_field( $step['impact'] ) : 'Medium';
			if ( ! in_array( $impact, array( 'High', 'Medium', 'Low' ), true ) ) {
				$impact = 'Medium';
			}
			$steps[] = array(
				'title'  => $title,
				'action' => $action,
				'impact' => $impact,
			);
		}

		if ( empty( $steps ) ) {
			return new WP_Error( 'gemini_empty', __( 'The active AI provider returned no usable steps. Try again.', 'frank-website-seo-checker-and-audit' ), array( 'status' => 502 ) );
		}

		return rest_ensure_response( array(
			'success' => true,
			'steps'   => $steps,
		) );
	}

	/**
	 * Generate SEO metadata using Gemini API.
	 */
	public function generate_seo_meta_ai( $request ) {
		$settings     = get_option( 'frank_seo_settings', array() );
		$api_key      = isset( $settings['geminiApiKey'] ) ? sanitize_text_field( $settings['geminiApiKey'] ) : '';
		$has_external = (bool) apply_filters( 'frank_seo_has_active_ai_provider', false );

		if ( empty( $api_key ) && ! $has_external ) {
			return new WP_Error( 'missing_api_key', 'Gemini API Key is not configured. Please add your key in Settings.', array( 'status' => 400 ) );
		}

		$limited = $this->ai_rate_limit_error();
		if ( is_wp_error( $limited ) ) {
			return $limited;
		}

		$meta = $this->generate_meta_with_gemini(
			$api_key,
			$request->get_param( 'title' ),
			$request->get_param( 'content' ),
			$request->get_param( 'keyword' )
		);

		if ( is_wp_error( $meta ) ) {
			return $meta;
		}

		return rest_ensure_response( array(
			'success'     => true,
			'title'       => $meta['title'],
			'description' => $meta['description'],
			'cached'      => ! empty( $meta['cached'] ),
		) );
	}

	/**
	 * One Gemini call that turns a page into a title and description.
	 *
	 * Shared by the editor button and the bulk run so both send the same prompt,
	 * and cached per prompt: regenerating the same page inside the cache window
	 * costs nothing from the owner's free quota.
	 *
	 * @param string $api_key Owner's key.
	 * @param string $title   Page title.
	 * @param string $content Page content (may be HTML).
	 * @param string $keyword Focus keyword, may be empty.
	 * @return array|WP_Error Title and description.
	 */
	private function generate_meta_with_gemini( $api_key, $title, $content, $keyword ) {
		$title   = sanitize_text_field( (string) $title );
		$keyword = sanitize_text_field( (string) $keyword );
		$content = wp_trim_words( wp_strip_all_tags( (string) $content ), 800 );

		$prompt = sprintf(
			"Generate an SEO Title and Meta Description for a web page.\n\n%s\n\nFocus Keyword: %s\nOriginal Title: %s\nContent Snippet: %s\n\nRequirements:\n1. The SEO Title must be between 40 and 60 characters, and should include the Focus Keyword when it fits naturally.\n2. The Meta Description must be between 120 and 160 characters, and should also include the Focus Keyword.\n3. Return the response as a JSON object with keys 'title' and 'description'. Do not wrap the JSON in markdown code blocks.",
			$this->ai_style_instructions(),
			$keyword ? $keyword : '[None]',
			$title ? $title : '[None]',
			$content ? $content : '[None]'
		);

		$ai_context = (string) apply_filters( 'frank_seo_ai_cache_context', 'gemini' );
		$cache_key  = 'frank_seo_ai_meta_' . md5( $ai_context . '|' . $prompt );
		$cached    = get_transient( $cache_key );

		if ( is_array( $cached ) && ! empty( $cached['title'] ) && ! empty( $cached['description'] ) ) {
			$cached['cached'] = true;

			return $cached;
		}

		$text_response = $this->dispatch_external_ai_prompt( $prompt, true );

		if ( is_wp_error( $text_response ) ) {
			return $text_response;
		}

		if ( null === $text_response ) {
			// Keep the key out of the query string: URLs land in proxy/WAF/access
			// logs. x-goog-api-key is the documented header.
			$result = $this->gemini_generate_content(
				$api_key,
				array(
					'contents'         => array(
						array(
							'parts' => array(
								array( 'text' => $prompt ),
							),
						),
					),
					'generationConfig' => array(
						'responseMimeType' => 'application/json',
					),
				)
			);

			if ( is_wp_error( $result ) ) {
				return $result;
			}

			$status_code = (int) wp_remote_retrieve_response_code( $result );
			$body        = wp_remote_retrieve_body( $result );

			if ( 200 !== $status_code ) {
				return new WP_Error(
					429 === $status_code ? 'gemini_quota' : 'gemini_error',
					$this->gemini_error_text( $status_code, $body ),
					array( 'status' => 429 === $status_code ? 429 : 502 )
				);
			}

			$data          = json_decode( $body, true );
			$text_response = isset( $data['candidates'][0]['content']['parts'][0]['text'] ) ? trim( $data['candidates'][0]['content']['parts'][0]['text'] ) : '';
		}

		if ( '' === $text_response ) {
			return new WP_Error( 'gemini_empty', __( 'The active AI provider returned no text. Try again.', 'frank-website-seo-checker-and-audit' ), array( 'status' => 502 ) );
		}

		// Models still wrap JSON in fences now and then.
		$text_response = preg_replace( '/^```(?:json)?\s*|\s*```$/i', '', $text_response );

		$seo_meta = json_decode( $text_response, true );

		if ( ! is_array( $seo_meta ) || empty( $seo_meta['title'] ) || empty( $seo_meta['description'] ) ) {
			return new WP_Error( 'gemini_invalid_format', __( 'The active AI provider returned an unexpected format. Try again.', 'frank-website-seo-checker-and-audit' ), array( 'status' => 502 ) );
		}

		$meta = array(
			'title'       => sanitize_text_field( $seo_meta['title'] ),
			'description' => sanitize_text_field( $seo_meta['description'] ),
		);

		set_transient( $cache_key, $meta, 12 * HOUR_IN_SECONDS );

		$meta['cached'] = false;

		return $meta;
	}

	/**
	 * Generate and apply meta titles and descriptions for several pages at once.
	 *
	 * Every page is one request against the owner's own free quota, so the list is
	 * capped and the run stops at the first quota error instead of burning through
	 * the remaining pages with the same failure.
	 */
	public function generate_seo_meta_bulk( $request ) {
		$settings     = get_option( 'frank_seo_settings', array() );
		$api_key      = isset( $settings['geminiApiKey'] ) ? sanitize_text_field( $settings['geminiApiKey'] ) : '';
		$has_external = (bool) apply_filters( 'frank_seo_has_active_ai_provider', false );

		if ( empty( $api_key ) && ! $has_external ) {
			return new WP_Error( 'missing_api_key', 'Add your own Gemini API key in Settings to generate titles and descriptions.', array( 'status' => 400 ) );
		}

		$limited = $this->ai_rate_limit_error();
		if ( is_wp_error( $limited ) ) {
			return $limited;
		}

		$post_ids = $request->get_param( 'post_ids' );
		$post_ids = array_slice( array_values( array_filter( array_map( 'absint', (array) $post_ids ) ) ), 0, self::AI_BULK_LIMIT );

		if ( empty( $post_ids ) ) {
			return new WP_Error( 'invalid_params', 'Select at least one page to generate metadata for.', array( 'status' => 400 ) );
		}

		$results = array();

		foreach ( $post_ids as $post_id ) {
			$post = get_post( $post_id );

			if ( ! $post || ! in_array( $post->post_type, array( 'post', 'page' ), true ) || ! current_user_can( 'edit_post', $post_id ) ) {
				$results[] = array(
					'id'      => $post_id,
					'success' => false,
					'message' => __( 'This page cannot be edited.', 'frank-website-seo-checker-and-audit' ),
				);
				continue;
			}

			$meta = $this->generate_meta_with_gemini(
				$api_key,
				$post->post_title,
				$post->post_content,
				(string) get_post_meta( $post_id, '_frank_seo_focus_keyword', true )
			);

			if ( is_wp_error( $meta ) ) {
				$results[] = array(
					'id'      => $post_id,
					'success' => false,
					'message' => $meta->get_error_message(),
				);

				// Out of quota for this key: the rest would fail the same way.
				if ( 'gemini_quota' === $meta->get_error_code() ) {
					break;
				}

				continue;
			}

			update_post_meta( $post_id, '_frank_seo_title', $meta['title'] );
			update_post_meta( $post_id, '_frank_seo_description', $meta['description'] );

			$results[] = array(
				'id'          => $post_id,
				'success'     => true,
				'title'       => $meta['title'],
				'description' => $meta['description'],
			);
		}

		return rest_ensure_response( array(
			'success' => true,
			'results' => $results,
			'limit'   => self::AI_BULK_LIMIT,
		) );
	}

	/**
	 * Focus-keyword candidates taken from the page itself.
	 *
	 * Deterministic on purpose: keyword ideas should not cost AI quota, and the
	 * same page always produces the same list.
	 */
	public function suggest_keywords( $request ) {
		$title   = sanitize_text_field( (string) $request->get_param( 'title' ) );
		$content = wp_strip_all_tags( (string) $request->get_param( 'content' ) );
		$text    = trim( $title . ' ' . wp_trim_words( $content, 400 ) );

		if ( '' === $text ) {
			return rest_ensure_response( array( 'success' => true, 'keywords' => array() ) );
		}

		$stopwords = array_flip( array(
			'about', 'after', 'again', 'against', 'all', 'also', 'among', 'and', 'any', 'are', 'because',
			'been', 'before', 'being', 'both', 'but', 'can', 'could', 'did', 'does', 'doing', 'down',
			'during', 'each', 'few', 'for', 'from', 'further', 'had', 'has', 'have', 'having', 'her',
			'here', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'into', 'its', 'itself', 'just',
			'more', 'most', 'much', 'must', 'myself', 'nor', 'not', 'now', 'off', 'once', 'only', 'other',
			'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same', 'she', 'should', 'some',
			'such', 'than', 'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there',
			'these', 'they', 'this', 'those', 'through', 'too', 'under', 'until', 'very', 'was', 'were',
			'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'will', 'with', 'would',
			'you', 'your', 'yours', 'yourself', 'yourselves', 'page', 'post', 'read', 'new', 'use',
			'using', 'used', 'one', 'two', 'get', 'gets', 'make', 'made', 'within', 'without',
			// Short function words that would otherwise end up glued to a phrase.
			'a', 'i', 'an', 'am', 'as', 'at', 'be', 'by', 'do', 'he', 'if', 'in', 'is', 'it', 'me',
			'my', 'no', 'of', 'on', 'or', 'so', 'to', 'up', 'us', 'we',
		) );

		$words = preg_split( "/[^\\p{L}\\p{N}\\-']+/u", self::ai_lower( $text ), -1, PREG_SPLIT_NO_EMPTY );

		if ( empty( $words ) ) {
			return rest_ensure_response( array( 'success' => true, 'keywords' => array() ) );
		}

		$title_words = array_flip( (array) preg_split( "/[^\\p{L}\\p{N}\\-']+/u", self::ai_lower( $title ), -1, PREG_SPLIT_NO_EMPTY ) );
		$counts      = array();

		foreach ( $words as $index => $word ) {
			if ( isset( $stopwords[ $word ] ) || self::ai_length( $word ) < 3 ) {
				continue;
			}

			for ( $size = 1; $size <= 3; $size++ ) {
				$phrase_words = array_slice( $words, $index, $size );

				if ( count( $phrase_words ) < $size ) {
					break;
				}

				$usable = true;
				foreach ( $phrase_words as $part ) {
					if ( isset( $stopwords[ $part ] ) || self::ai_length( $part ) < 2 ) {
						$usable = false;
						break;
					}
				}

				if ( ! $usable ) {
					continue;
				}

				$phrase = implode( ' ', $phrase_words );

				// Longer phrases are more specific, and words from the title are
				// what the page is actually about.
				$weight = $size + ( isset( $title_words[ $phrase_words[0] ] ) ? 2 : 0 );

				$counts[ $phrase ] = ( isset( $counts[ $phrase ] ) ? $counts[ $phrase ] : 0 ) + $weight;
			}
		}

		arsort( $counts );

		$keywords = array();

		foreach ( array_keys( $counts ) as $phrase ) {
			$redundant = false;

			foreach ( $keywords as $picked ) {
				if ( false !== strpos( $picked, $phrase ) ) {
					$redundant = true;
					break;
				}
			}

			if ( $redundant ) {
				continue;
			}

			$keywords[] = $phrase;

			if ( count( $keywords ) >= 5 ) {
				break;
			}
		}

		return rest_ensure_response( array(
			'success'  => true,
			'keywords' => $keywords,
		) );
	}

	/**
	 * Get XML Sitemap metadata, detected post types, taxonomies, and live status.
	 */
	public function get_sitemap_metadata( $request ) {
		$settings = get_option( 'frank_seo_settings', array() );
		$enabled  = isset( $settings['enableSitemap'] ) ? (bool) $settings['enableSitemap'] : ( isset( $settings['xmlSitemaps'] ) ? (bool) $settings['xmlSitemaps'] : true );

		// Detect all public post types
		$post_types_objects = get_post_types( array( 'public' => true ), 'objects' );
		unset( $post_types_objects['attachment'] );

		$post_types_list = array();
		foreach ( $post_types_objects as $pt_name => $pt_obj ) {
			$count = wp_count_posts( $pt_name );
			$published = isset( $count->publish ) ? (int) $count->publish : 0;
			$post_types_list[] = array(
				'name'      => $pt_name,
				'label'     => $pt_obj->labels->name ?: $pt_name,
				'count'     => $published,
			);
		}

		// Detect all public taxonomies
		$taxonomies_objects = get_taxonomies( array( 'public' => true ), 'objects' );
		unset( $taxonomies_objects['post_format'] );

		$taxonomies_list = array();
		foreach ( $taxonomies_objects as $tax_name => $tax_obj ) {
			$terms_count = (int) wp_count_terms( array(
				'taxonomy'   => $tax_name,
				'hide_empty' => true,
			) );
			$taxonomies_list[] = array(
				'name'      => $tax_name,
				'label'     => $tax_obj->labels->name ?: $tax_name,
				'count'     => $terms_count,
			);
		}

		return rest_ensure_response( array(
			'success'              => true,
			'sitemap_url'          => home_url( '/sitemap_index.xml' ),
			'is_enabled'           => $enabled,
			'available_post_types' => $post_types_list,
			'available_taxonomies' => $taxonomies_list,
		) );
	}

	/**
	 * Clear XML Sitemap cache.
	 */
	public function clear_sitemap_cache( $request ) {
		$sitemap_engine = new Frank_SEO_Sitemap();
		$sitemap_engine->clear_cache();
		flush_rewrite_rules();

		return rest_ensure_response( array(
			'success' => true,
			'message' => 'Sitemap transient cache flushed and rewrite rules refreshed successfully.',
		) );
	}
}

