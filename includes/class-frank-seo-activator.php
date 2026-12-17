<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Fired during plugin activation.
 */
class Frank_SEO_Activator {

	/**
	 * Create database tables on activation.
	 */
	public static function activate() {
		global $wpdb;

		$charset_collate = $wpdb->get_charset_collate();

		self::migrate_ai_bot_blocker();

		// Pages table
		$table_pages = $wpdb->prefix . 'frank_audit_pages';
		$sql_pages = "CREATE TABLE $table_pages (
			page_id bigint(20) unsigned NOT NULL,
			url varchar(2048) NOT NULL,
			title text NOT NULL,
			seo_score tinyint(3) NOT NULL DEFAULT 0,
			errors_count mediumint(9) NOT NULL DEFAULT 0,
			warnings_count mediumint(9) NOT NULL DEFAULT 0,
			notices_count mediumint(9) NOT NULL DEFAULT 0,
			last_scanned_at datetime DEFAULT NULL,
			PRIMARY KEY  (page_id)
		) $charset_collate;";

		// Issues table
		$table_issues = $wpdb->prefix . 'frank_audit_issues';
		$sql_issues = "CREATE TABLE $table_issues (
			issue_id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			page_id bigint(20) unsigned NOT NULL,
			issue_type varchar(100) NOT NULL,
			severity varchar(20) NOT NULL,
			status varchar(20) NOT NULL DEFAULT 'Open',
			details text NOT NULL,
			first_detected_at datetime DEFAULT NULL,
			last_scanned_at datetime DEFAULT NULL,
			PRIMARY KEY  (issue_id),
			KEY page_id (page_id)
		) $charset_collate;";

		// History table
		$table_history = $wpdb->prefix . 'frank_audit_history';
		$sql_history = "CREATE TABLE $table_history (
			history_id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			issue_id bigint(20) unsigned NOT NULL,
			page_id bigint(20) unsigned NOT NULL,
			user_id bigint(20) unsigned NOT NULL,
			action varchar(50) NOT NULL,
			old_value text NOT NULL,
			new_value text NOT NULL,
			created_at datetime DEFAULT NULL,
			PRIMARY KEY  (history_id),
			KEY issue_id (issue_id),
			KEY page_id (page_id)
		) $charset_collate;";

		// Links table
		$table_links = $wpdb->prefix . 'frank_audit_links';
		$sql_links = "CREATE TABLE $table_links (
			link_id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			page_id bigint(20) unsigned NOT NULL,
			url varchar(2048) NOT NULL,
			anchor_text text NOT NULL,
			link_type varchar(20) NOT NULL,
			status_code int(5) DEFAULT NULL,
			PRIMARY KEY  (link_id),
			KEY page_id (page_id),
			KEY url (url(255))
		) $charset_collate;";

		// Redirects table
		$table_redirects = $wpdb->prefix . 'frank_seo_redirects';
		$sql_redirects = "CREATE TABLE $table_redirects (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			url_from varchar(2048) NOT NULL,
			url_to varchar(2048) NOT NULL,
			status int(3) NOT NULL DEFAULT 301,
			hits bigint(20) unsigned NOT NULL DEFAULT 0,
			created_at datetime DEFAULT NULL,
			PRIMARY KEY  (id),
			KEY url_from (url_from(255))
		) $charset_collate;";

		// 404 Logs table
		$table_404 = $wpdb->prefix . 'frank_seo_404_logs';
		$sql_404 = "CREATE TABLE $table_404 (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			url varchar(2048) NOT NULL,
			referer varchar(2048) DEFAULT NULL,
			user_agent varchar(512) DEFAULT NULL,
			hits bigint(20) unsigned NOT NULL DEFAULT 1,
			last_hit datetime DEFAULT NULL,
			PRIMARY KEY  (id),
			KEY url (url(255))
		) $charset_collate;";

		require_once( ABSPATH . 'wp-admin/includes/upgrade.php' );
		dbDelta( $sql_pages );
		dbDelta( $sql_issues );
		dbDelta( $sql_history );
		dbDelta( $sql_links );
		dbDelta( $sql_redirects );
		dbDelta( $sql_404 );

		// Do NOT flush here. On the version-upgrade path this runs on init before
		// the sitemap rules are registered, which wiped them until the user re-saved
		// Permalinks. Flag it and flush on shutdown, after all rules exist.
		update_option( 'frank_seo_flush_rewrite_rules', 1 );
	}

	/**
	 * 1.2.1: the AI bot blocker used to be on by default and blocked a hardcoded
	 * list. It now defaults to off with an explicit per-crawler list.
	 *
	 * Sites that were already blocking keep the exact same 16 user agents, so
	 * their robots.txt does not change without a decision. Sites that had it off,
	 * and fresh installs, start with nothing blocked.
	 */
	private static function migrate_ai_bot_blocker() {
		$settings = get_option( 'frank_seo_settings', array() );

		if ( empty( $settings ) || array_key_exists( 'aiBlockedBots', $settings ) ) {
			return;
		}

		if ( ! class_exists( 'Frank_SEO_Bot_Blocker' ) ) {
			require_once FRANK_SEO_AUDIT_DIR . 'includes/class-frank-seo-bot-blocker.php';
		}

		$was_enabled = ! empty( $settings['enableAiBotBlocker'] );

		$settings['aiBlockedBots'] = $was_enabled ? Frank_SEO_Bot_Blocker::known_bot_names() : array();

		update_option( 'frank_seo_settings', $settings );
	}
}
