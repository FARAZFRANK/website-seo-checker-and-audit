<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Handles rendering of custom meta tags, canonicals, OG tags, and titles on the front-end.
 */
class Frank_SEO_Meta_Renderer {

	/**
	 * Register actions and filters.
	 */
	public function init() {
		// Document title filter
		add_filter( 'pre_get_document_title', array( $this, 'filter_document_title' ), 15 );
		add_filter( 'document_title_parts', array( $this, 'filter_title_parts' ), 15 );

		// Front-end head meta tags
		add_action( 'wp_head', array( $this, 'render_head_meta_tags' ), 2 );

		// Core already prints canonical + robots meta. Filter those instead of
		// echoing a second copy that crawlers may pick over ours.
		add_filter( 'get_canonical_url', array( $this, 'filter_canonical_url' ), 10, 2 );
		add_filter( 'wp_robots', array( $this, 'filter_wp_robots' ) );
		
		// Visual broken link highlighter for admins
		add_action( 'wp_footer', array( $this, 'render_broken_links_highlighter' ) );
	}

	/**
	 * Filter the entire page title if custom SEO title is set.
	 */
	public function filter_document_title( $title ) {
		if ( is_singular() ) {
			$post_id = get_the_ID();
			$custom_title = get_post_meta( $post_id, '_frank_seo_title', true );
			if ( ! empty( $custom_title ) ) {
				// Do not escape here: WordPress escapes the title at output, so
				// esc_html() produced visible &amp;amp; entities in <title>.
				return $custom_title;
			}
		}
		return $title;
	}

	/**
	 * Filter the document title parts to inject custom title cleanly.
	 */
	public function filter_title_parts( $parts ) {
		if ( is_singular() ) {
			$post_id = get_the_ID();
			$custom_title = get_post_meta( $post_id, '_frank_seo_title', true );
			if ( ! empty( $custom_title ) ) {
				$parts['title'] = $custom_title;
			}
		}
		return $parts;
	}

	/**
	 * Use the custom canonical through core instead of printing a second tag.
	 *
	 * @param string  $canonical_url Canonical URL computed by core.
	 * @param WP_Post $post          Current post.
	 * @return string
	 */
	public function filter_canonical_url( $canonical_url, $post ) {
		if ( $post && ! empty( $post->ID ) ) {
			$custom = get_post_meta( $post->ID, '_frank_seo_canonical', true );
			if ( ! empty( $custom ) ) {
				return $custom;
			}
		}
		return $canonical_url;
	}

	/**
	 * Merge our index/follow directives into core's robots array.
	 *
	 * @param array $robots Core robots directives.
	 * @return array
	 */
	public function filter_wp_robots( $robots ) {
		if ( ! is_singular() ) {
			return $robots;
		}

		$post_id = get_the_ID();
		if ( ! $post_id ) {
			return $robots;
		}

		// Raw value: an empty string means the owner never made a choice, which is
		// what lets the WooCommerce rule below tell "unset" from "Index".
		$raw_index = (string) get_post_meta( $post_id, '_frank_seo_robots_index', true );
		$index     = $raw_index ?: 'index';
		$follow    = get_post_meta( $post_id, '_frank_seo_robots_follow', true ) ?: 'follow';

		if ( 'noindex' === $index ) {
			$robots['noindex'] = true;
			unset( $robots['index'] );
		}
		if ( 'nofollow' === $follow ) {
			$robots['nofollow'] = true;
		unset( $robots['follow'] );
		}

		// Out-of-stock products: keep the page reachable for existing links but
		// stop it competing in results. Only when the owner has not chosen a
		// directive themselves — an explicit Index wins, and an explicit
		// Nofollow is never flipped back to Follow.
		$settings   = get_option( 'frank_seo_settings', array() );
		$enable_woo = isset( $settings['enableWooCommerceSEO'] ) ? (bool) $settings['enableWooCommerceSEO'] : true;

		if ( $enable_woo && '' === $raw_index && function_exists( 'is_product' ) && is_product() ) {
			global $product;
			if ( is_a( $product, 'WC_Product' ) && ! $product->is_in_stock() ) {
				$robots['noindex'] = true;
				if ( 'nofollow' !== $follow ) {
					$robots['follow'] = true;
				}
				unset( $robots['index'] );
			}
		}

		return $robots;
	}

	/**
	 * Render standard meta tags, Open Graph, and Twitter Cards in wp_head.
	 */
	public function render_head_meta_tags() {
		$post_id = get_the_ID();
		
		$settings = get_option( 'frank_seo_settings', array() );
		$enable_woo = isset( $settings['enableWooCommerceSEO'] ) ? (bool) $settings['enableWooCommerceSEO'] : true;
		$enable_og  = isset( $settings['enableOpenGraph'] ) ? (bool) $settings['enableOpenGraph'] : true;

		// 0. Global Integrations (GA4 & GSC)
		if ( ! empty( $settings['gscVerification'] ) ) {
			echo '<!-- Frank SEO Google Search Console -->' . "\n";
			echo '<meta name="google-site-verification" content="' . esc_attr( sanitize_text_field( $settings['gscVerification'] ) ) . '" />' . "\n";
		}

		if ( ! empty( $settings['ga4Id'] ) ) {
			$ga4_id = sanitize_text_field( $settings['ga4Id'] );
			$ga4_url = esc_url_raw( 'https://www.googletagmanager.com/gtag/js?id=' . rawurlencode( $ga4_id ) );
			wp_enqueue_script( 'frank-seo-ga4', $ga4_url, array(), null, false );
			if ( function_exists( 'wp_script_add_data' ) ) {
				wp_script_add_data( 'frank-seo-ga4', 'strategy', 'async' );
			}
			$inline_ga4 = 'window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag("js", new Date()); gtag("config", ' . wp_json_encode( $ga4_id ) . ');';
			wp_add_inline_script( 'frank-seo-ga4', $inline_ga4 );
		}

		if ( ! is_singular() ) {
			return; // The rest of these tags are for singular posts/pages
		}

		// 1. Fetch custom post meta settings
		$meta_description = get_post_meta( $post_id, '_frank_seo_description', true );
		$robots_index     = get_post_meta( $post_id, '_frank_seo_robots_index', true ) ?: 'index';
		$robots_follow    = get_post_meta( $post_id, '_frank_seo_robots_follow', true ) ?: 'follow';
		$canonical_url    = get_post_meta( $post_id, '_frank_seo_canonical', true );

		// Fallback to default excerpt/content if custom description is empty
		if ( empty( $meta_description ) ) {
			$post = get_post( $post_id );
			if ( ! empty( $post->post_excerpt ) ) {
				$meta_description = wp_strip_all_tags( $post->post_excerpt );
			} else {
				$meta_description = wp_strip_all_tags( wp_trim_words( $post->post_content, 25 ) );
			}
		}
		$meta_description = sanitize_text_field( $meta_description );

		// Output standard description
		if ( ! empty( $meta_description ) ) {
			echo '<meta name="description" content="' . esc_attr( $meta_description ) . '" />' . "\n";
		}

		// robots + canonical are emitted once, by core, via the filters registered
		// in init() (filter_wp_robots / filter_canonical_url).
		if ( empty( $canonical_url ) ) {
			$canonical_url = get_permalink( $post_id );
		}

		// 2. Open Graph Tags (Facebook)
		if ( $enable_og ) {
			$og_title = get_post_meta( $post_id, '_frank_seo_og_title', true );
			if ( empty( $og_title ) ) {
				$og_title = get_post_meta( $post_id, '_frank_seo_title', true ) ?: get_the_title( $post_id );
			}

			$og_desc = get_post_meta( $post_id, '_frank_seo_og_description', true ) ?: $meta_description;

			$og_image = get_post_meta( $post_id, '_frank_seo_og_image', true );
			if ( empty( $og_image ) && has_post_thumbnail( $post_id ) ) {
				$og_image = get_the_post_thumbnail_url( $post_id, 'large' );
			}

			echo '<!-- Frank SEO Open Graph Tags -->' . "\n";
			echo '<meta property="og:locale" content="' . esc_attr( get_locale() ) . '" />' . "\n";
			echo '<meta property="og:type" content="' . ( is_single() ? 'article' : 'website' ) . '" />' . "\n";
			echo '<meta property="og:title" content="' . esc_attr( $og_title ) . '" />' . "\n";
			if ( ! empty( $og_desc ) ) {
				echo '<meta property="og:description" content="' . esc_attr( $og_desc ) . '" />' . "\n";
			}
			echo '<meta property="og:url" content="' . esc_url( $canonical_url ) . '" />' . "\n";
			echo '<meta property="og:site_name" content="' . esc_attr( get_bloginfo( 'name' ) ) . '" />' . "\n";
			if ( ! empty( $og_image ) ) {
				echo '<meta property="og:image" content="' . esc_url( $og_image ) . '" />' . "\n";
				echo '<meta property="og:image:secure_url" content="' . esc_url( $og_image ) . '" />' . "\n";
			}

			// WooCommerce OpenGraph extensions
			if ( $enable_woo && function_exists( 'is_product' ) && is_product() ) {
				global $product;
				if ( is_a( $product, 'WC_Product' ) ) {
					echo '<meta property="product:price:amount" content="' . esc_attr( $product->get_price() ) . '" />' . "\n";
					echo '<meta property="product:price:currency" content="' . esc_attr( get_woocommerce_currency() ) . '" />' . "\n";
					echo '<meta property="product:availability" content="' . ( $product->is_in_stock() ? 'instock' : 'oos' ) . '" />' . "\n";
				}
			}

			// Article publisher details
			if ( is_single() ) {
				$publish_date = get_the_date( 'c', $post_id );
				$modified_date = get_the_modified_date( 'c', $post_id );
				echo '<meta property="article:published_time" content="' . esc_attr( $publish_date ) . '" />' . "\n";
				echo '<meta property="article:modified_time" content="' . esc_attr( $modified_date ) . '" />' . "\n";
			}

			// 3. Twitter Card Tags
			echo '<!-- Frank SEO Twitter Card Tags -->' . "\n";
			echo '<meta name="twitter:card" content="summary_large_image" />' . "\n";
			echo '<meta name="twitter:title" content="' . esc_attr( $og_title ) . '" />' . "\n";
			if ( ! empty( $og_desc ) ) {
				echo '<meta name="twitter:description" content="' . esc_attr( $og_desc ) . '" />' . "\n";
			}
			if ( ! empty( $og_image ) ) {
				echo '<meta name="twitter:image" content="' . esc_url( $og_image ) . '" />' . "\n";
			}
		}
	}

	/**
	 * Renders an inline script to highlight broken links for logged-in administrators.
	 */
	public function render_broken_links_highlighter() {
		if ( ! is_user_logged_in() || ! current_user_can( 'manage_options' ) || ! is_singular() ) {
			return;
		}

		$post_id = get_the_ID();
		global $wpdb;
		$table_links = $wpdb->prefix . 'frank_audit_links';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
		$broken_links = $wpdb->get_col( $wpdb->prepare( "SELECT url FROM $table_links WHERE page_id = %d AND (status_code >= 400 OR status_code = 0)", $post_id ) );

		if ( empty( $broken_links ) ) {
			return;
		}
		?>
		<script>
		document.addEventListener('DOMContentLoaded', function() {
			var brokenLinks = <?php echo wp_json_encode( $broken_links ); ?>;
			var links = document.getElementsByTagName('a');
			for (var i = 0; i < links.length; i++) {
				if (brokenLinks.includes(links[i].href)) {
					links[i].style.border = '2px dashed red';
					links[i].title = 'Frank SEO: Broken Link Detected!';
					links[i].style.backgroundColor = 'rgba(255,0,0,0.1)';
				}
			}
		});
		</script>
		<?php
	}
}
