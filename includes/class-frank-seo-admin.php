<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * The admin-specific functionality of the plugin.
 */
class Frank_SEO_Admin {

	/**
	 * Initialize the class and set its properties.
	 */
	public function init() {
		add_action( 'admin_menu', array( $this, 'add_plugin_admin_menu' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_styles_and_scripts' ) );
		add_filter( 'admin_body_class', array( $this, 'filter_admin_body_class' ) );
		
		// Register meta fields for REST API access (needed for Gutenberg)
		add_action( 'init', array( $this, 'register_seo_meta' ) );

		// Products are edited with the classic editor, so their robots directives
		// need a meta box rather than the Gutenberg sidebar.
		add_action( 'add_meta_boxes', array( $this, 'add_robots_meta_box' ) );
		add_action( 'save_post', array( $this, 'save_robots_meta_box' ), 10, 2 );

		// Enqueue Gutenberg block editor sidebar assets
		add_action( 'enqueue_block_editor_assets', array( $this, 'enqueue_editor_assets' ) );

		// Add type="module" to enqueued ESM script tags
		// add_filter( 'script_loader_tag', array( $this, 'add_module_type_attribute' ), 10, 3 );
	}

	/**
	 * Register the administration menu for this plugin into the WordPress Dashboard menu.
	 */
	public function add_plugin_admin_menu() {
		add_menu_page(
			__( 'Frank SEO Checker & Audit', 'frank-website-seo-checker-and-audit' ),
			__( 'Frank SEO Checker & Audit', 'frank-website-seo-checker-and-audit' ),
			'manage_options',
			'frank-seo-audit',
			array( $this, 'display_plugin_setup_page' ),
			'dashicons-chart-area',
			80
		);

		add_submenu_page(
			'frank-seo-audit',
			__( 'Dashboard', 'frank-website-seo-checker-and-audit' ),
			__( 'Dashboard', 'frank-website-seo-checker-and-audit' ),
			'manage_options',
			'frank-seo-audit',
			array( $this, 'display_plugin_setup_page' )
		);

		// Each in-app screen gets its own submenu entry so it can be opened in one
		// click from the WordPress menu instead of via the in-page rail.
		$screens = array(
			'frank-seo-history'      => __( 'Audit History', 'frank-website-seo-checker-and-audit' ),
			'frank-seo-redirects'    => __( 'Redirects', 'frank-website-seo-checker-and-audit' ),
			'frank-seo-404-monitor'  => __( '404 Monitor', 'frank-website-seo-checker-and-audit' ),
		);

		foreach ( $screens as $slug => $label ) {
			add_submenu_page(
				'frank-seo-audit',
				$label,
				$label,
				'manage_options',
				$slug,
				array( $this, 'display_plugin_setup_page' )
			);
		}

		add_submenu_page(
			'frank-seo-audit',
			__( 'XML Sitemap', 'frank-website-seo-checker-and-audit' ),
			__( 'XML Sitemap', 'frank-website-seo-checker-and-audit' ),
			'manage_options',
			'frank-seo-sitemap',
			array( $this, 'display_plugin_setup_page' )
		);

		add_submenu_page(
			'frank-seo-audit',
			__( 'Settings', 'frank-website-seo-checker-and-audit' ),
			__( 'Settings', 'frank-website-seo-checker-and-audit' ),
			'manage_options',
			'frank-seo-settings',
			array( $this, 'display_plugin_setup_page' )
		);

		add_submenu_page(
			'frank-seo-audit',
			__( 'How To Use', 'frank-website-seo-checker-and-audit' ),
			__( 'How To Use', 'frank-website-seo-checker-and-audit' ),
			'manage_options',
			'frank-seo-how-to-use',
			array( $this, 'display_plugin_setup_page' )
		);
	}

	/**
	 * Render the settings page for this plugin.
	 */
	public function display_plugin_setup_page() {
		// Provide the React root node
		echo wp_kses_post( '<div id="frank-seo-audit-root"></div>' );
	}

	/**
	 * Register post meta fields for SEO so Gutenberg can save/read them automatically.
	 */
	public function register_seo_meta() {
		$meta_keys = array(
			'_frank_seo_title'          => 'string',
			'_frank_seo_description'    => 'string',
			'_frank_seo_focus_keyword'  => 'string',
			'_frank_seo_robots_index'   => 'string',
			'_frank_seo_robots_follow'  => 'string',
			'_frank_seo_canonical'      => 'string',
			'_frank_seo_og_title'       => 'string',
			'_frank_seo_og_description' => 'string',
			'_frank_seo_og_image'       => 'string',
			'_frank_seo_custom_schema'  => 'string',
		);

		$post_types = array( 'post', 'page' );

		foreach ( $post_types as $post_type ) {
			foreach ( $meta_keys as $key => $type ) {
				register_post_meta( $post_type, $key, array(
					'show_in_rest'  => true,
					'single'        => true,
					'type'          => $type,
					'auth_callback' => function() {
						return current_user_can( 'edit_posts' );
					}
				) );
			}
		}

		// WooCommerce products: only the robots directives, saved by the meta box
		// below. Registered on `init` (WooCommerce adds the `product` post type at
		// priority 5) so the values stay REST-readable like the post/page ones.
		if ( post_type_exists( 'product' ) ) {
			foreach ( array( '_frank_seo_robots_index', '_frank_seo_robots_follow' ) as $key ) {
				register_post_meta( 'product', $key, array(
					'show_in_rest'  => true,
					'single'        => true,
					'type'          => 'string',
					'auth_callback' => function() {
						return current_user_can( 'edit_posts' );
					}
				) );
			}
		}
	}

	/**
	 * Add the Frank SEO robots meta box to the product edit screen.
	 */
	public function add_robots_meta_box() {
		add_meta_box(
			'frank-seo-robots',
			__( 'Frank SEO Robots', 'frank-website-seo-checker-and-audit' ),
			array( $this, 'render_robots_meta_box' ),
			'product',
			'side',
			'default'
		);
	}

	/**
	 * Render the Index / No Index controls for a product.
	 *
	 * @param WP_Post $post Product being edited.
	 */
	public function render_robots_meta_box( $post ) {
		wp_nonce_field( 'frank_seo_robots_meta_box', 'frank_seo_robots_nonce' );

		$index  = (string) get_post_meta( $post->ID, '_frank_seo_robots_index', true );
		$follow = (string) get_post_meta( $post->ID, '_frank_seo_robots_follow', true );

		$index_options = array(
			''        => __( 'Default (automatic)', 'frank-website-seo-checker-and-audit' ),
			'index'   => __( 'Index', 'frank-website-seo-checker-and-audit' ),
			'noindex' => __( 'No Index', 'frank-website-seo-checker-and-audit' ),
		);

		$follow_options = array(
			''         => __( 'Default (automatic)', 'frank-website-seo-checker-and-audit' ),
			'follow'   => __( 'Follow', 'frank-website-seo-checker-and-audit' ),
			'nofollow' => __( 'No Follow', 'frank-website-seo-checker-and-audit' ),
		);

		$wrapper = 'display:block;margin:0 0 12px;';
		$label   = 'display:block;font-weight:600;margin-bottom:4px;';
		$select  = 'width:100%;';
		?>
		<p style="margin:0 0 12px;color:#646970;">
			<?php esc_html_e( 'Controls the meta robots tag on this product page.', 'frank-website-seo-checker-and-audit' ); ?>
		</p>

		<p style="<?php echo esc_attr( $wrapper ); ?>">
			<label for="frank-seo-robots-index" style="<?php echo esc_attr( $label ); ?>">
				<?php esc_html_e( 'Indexing', 'frank-website-seo-checker-and-audit' ); ?>
			</label>
			<select id="frank-seo-robots-index" name="_frank_seo_robots_index" style="<?php echo esc_attr( $select ); ?>">
				<?php foreach ( $index_options as $value => $label_text ) : ?>
					<option value="<?php echo esc_attr( $value ); ?>" <?php selected( $index, $value ); ?>>
						<?php echo esc_html( $label_text ); ?>
					</option>
				<?php endforeach; ?>
			</select>
		</p>

		<p style="<?php echo esc_attr( $wrapper ); ?>">
			<label for="frank-seo-robots-follow" style="<?php echo esc_attr( $label ); ?>">
				<?php esc_html_e( 'Link following', 'frank-website-seo-checker-and-audit' ); ?>
			</label>
			<select id="frank-seo-robots-follow" name="_frank_seo_robots_follow" style="<?php echo esc_attr( $select ); ?>">
				<?php foreach ( $follow_options as $value => $label_text ) : ?>
					<option value="<?php echo esc_attr( $value ); ?>" <?php selected( $follow, $value ); ?>>
						<?php echo esc_html( $label_text ); ?>
					</option>
				<?php endforeach; ?>
			</select>
		</p>

		<p style="margin:0;color:#646970;">
			<?php esc_html_e( 'Default lets the plugin decide: out-of-stock products are set to No Index automatically. Choosing Index keeps the product indexable even when it is out of stock.', 'frank-website-seo-checker-and-audit' ); ?>
		</p>
		<?php
	}

	/**
	 * Save the robots directives chosen in the product meta box.
	 *
	 * An empty choice deletes the meta row so the automatic WooCommerce rule
	 * (out-of-stock products) keeps working.
	 *
	 * @param int     $post_id Post ID.
	 * @param WP_Post $post    Post object.
	 */
	public function save_robots_meta_box( $post_id, $post ) {
		if ( ! isset( $_POST['frank_seo_robots_nonce'] ) ) {
			return;
		}

		$nonce = sanitize_text_field( wp_unslash( $_POST['frank_seo_robots_nonce'] ) );
		if ( ! wp_verify_nonce( $nonce, 'frank_seo_robots_meta_box' ) ) {
			return;
		}

		if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
			return;
		}

		if ( ! $post || 'product' !== $post->post_type || ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}

		$fields = array(
			'_frank_seo_robots_index'  => array( 'index', 'noindex' ),
			'_frank_seo_robots_follow' => array( 'follow', 'nofollow' ),
		);

		foreach ( $fields as $key => $allowed ) {
			$raw = isset( $_POST[ $key ] ) ? sanitize_key( wp_unslash( $_POST[ $key ] ) ) : '';

			if ( in_array( $raw, $allowed, true ) ) {
				update_post_meta( $post_id, $key, $raw );
			} else {
				delete_post_meta( $post_id, $key );
			}
		}
	}

	/**
	 * Enqueue Gutenberg sidebar assets.
	 */
	public function enqueue_editor_assets() {
		$js_path = FRANK_SEO_AUDIT_DIR . 'assets/dist/sidebar.js';
		$css_path = FRANK_SEO_AUDIT_DIR . 'assets/dist/style.css';

		if ( file_exists( $js_path ) ) {
			$js_version = filemtime( $js_path );
			if ( function_exists( 'wp_enqueue_media' ) ) {
				wp_enqueue_media();
			}
			wp_enqueue_script(
				'frank-seo-editor-sidebar',
				FRANK_SEO_AUDIT_URL . 'assets/dist/sidebar.js',
				array(
					'wp-plugins',
					'wp-edit-post',
					'wp-element',
					'wp-components',
					'wp-data',
					'wp-i18n',
					'wp-editor',
				),
				$js_version,
				true
			);

			// The editor bundle reads window.frankSeoData for its REST base + nonce.
			wp_localize_script( 'frank-seo-editor-sidebar', 'frankSeoData', array(
				'api_url' => esc_url_raw( rest_url( 'frank-seo/v1/' ) ),
				'nonce'   => wp_create_nonce( 'wp_rest' ),
			) );

			// Scoped editor sidebar styles for Robots button groups and OpenGraph media preview.
			wp_register_style( 'frank-seo-editor-sidebar-ui', false, array( 'wp-components' ), $js_version );
			wp_enqueue_style( 'frank-seo-editor-sidebar-ui' );
			wp_add_inline_style(
				'frank-seo-editor-sidebar-ui',
				'.frank-seo-sidebar-content .frank-seo-robots-stack{display:flex;flex-direction:column;gap:12px;margin-top:4px;}'
				. '.frank-seo-sidebar-content .frank-seo-robots-label{display:block;font-size:11px;font-weight:500;text-transform:uppercase;color:#1e1e1e;margin-bottom:6px;}'
				. '.frank-seo-sidebar-content .frank-seo-robots-buttons{display:flex;gap:8px;flex-wrap:wrap;}'
				. '.frank-seo-sidebar-content .frank-seo-media-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;}'
				. '.frank-seo-sidebar-content .frank-seo-media-preview{margin-top:10px;border:1px solid #dcdcde;border-radius:6px;overflow:hidden;background:#f8fafc;}'
				. '.frank-seo-sidebar-content .frank-seo-media-preview img{display:block;width:100%;max-height:140px;object-fit:cover;}'
			);
		}

		// Editor sidebar uses core WordPress components with its own scoped styling;
		// avoid loading dashboard CSS in the Block Editor so dark/light variables never leak.
	}

	/**
	 * Allowed admin page slugs that share the React SPA shell.
	 *
	 * @return array
	 */
	private function get_spa_allowed_pages() {
		$allowed_pages = array(
			'frank-seo-audit',
			'frank-seo-how-to-use',
			'frank-seo-history',
			'frank-seo-redirects',
			'frank-seo-404-monitor',
			'frank-seo-settings',
			'frank-seo-sitemap',
		);

		if ( defined( 'FRANK_SEO_PRO_VERSION' ) ) {
			$allowed_pages[] = 'frank-seo-pro-reports';
		}

		return $allowed_pages;
	}

	/**
	 * Add a screen-scoped body class on Free SPA pages so WP's 20px left gutter can be removed cleanly.
	 *
	 * @param string $classes Existing admin body classes.
	 * @return string
	 */
	public function filter_admin_body_class( $classes ) {
		$allowed_pages = $this->get_spa_allowed_pages();

		// phpcs:ignore WordPress.Security.NonceVerification.Recommended
		$current_page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';
		if ( '' !== $current_page && in_array( $current_page, $allowed_pages, true ) ) {
			$classes .= ' frank-seo-fullbleed';
		}

		return $classes;
	}

	/**
	 * Register and enqueue the admin-specific stylesheet and JavaScript.
	 */
	public function enqueue_styles_and_scripts( $hook_suffix ) {
		// Only load assets on our plugin pages
		$allowed_pages = $this->get_spa_allowed_pages();

		// phpcs:ignore WordPress.Security.NonceVerification.Recommended
		$current_page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';

		if ( empty( $current_page ) || ! in_array( $current_page, $allowed_pages, true ) ) {
			return;
		}
		
		$js_path = FRANK_SEO_AUDIT_DIR . 'assets/dist/index.js';
		$css_path = FRANK_SEO_AUDIT_DIR . 'assets/dist/style.css';

		if ( file_exists( $js_path ) ) {
			$js_version = filemtime( $js_path );
			wp_enqueue_script(
				'frank-seo-audit-js',
				FRANK_SEO_AUDIT_URL . 'assets/dist/index.js',
				array(), // bundled React natively
				$js_version,
				true
			);
		}

		if ( file_exists( $css_path ) ) {
			$css_version = filemtime( $css_path );
			wp_enqueue_style(
				'frank-seo-audit-css',
				FRANK_SEO_AUDIT_URL . 'assets/dist/style.css',
				array(),
				$css_version,
				'all'
			);
		}

		// Localize script to pass data to React
		wp_localize_script( 'frank-seo-audit-js', 'frankSeoData', array(
			'api_url'       => esc_url_raw( rest_url( 'frank-seo/v1/' ) ),
			'pro_api_url'   => esc_url_raw( rest_url( 'frank-seo-pro/v1/' ) ),
			'admin_url'     => esc_url_raw( admin_url() ),
			'nonce'         => wp_create_nonce( 'wp_rest' ),
			'version'       => FRANK_SEO_AUDIT_VERSION,
			'proActive'     => defined( 'FRANK_SEO_PRO_VERSION' ),
			'proVersion'    => defined( 'FRANK_SEO_PRO_VERSION' ) ? FRANK_SEO_PRO_VERSION : '',
			'proReportsUrl' => esc_url_raw( admin_url( 'admin.php?page=frank-seo-pro-reports' ) ),
			'proAiUrl'      => esc_url_raw( admin_url( 'admin.php?page=frank-seo-pro-reports&tab=ai' ) ),
		) );
	}

	/**
	 * Add type="module" to enqueued ESM script tags.
	 */
	public function add_module_type_attribute( $tag, $handle, $src ) {
		if ( 'frank-seo-audit-js' === $handle || 'frank-seo-editor-sidebar' === $handle ) {
			if ( false === strpos( $tag, 'type=' ) ) {
				return str_replace( '<script ', '<script type="module" ', $tag );
			}
			return preg_replace( '/\btype=(["\'])[^"\']*\1/', 'type="module"', $tag );
		}
		return $tag;
	}
}
