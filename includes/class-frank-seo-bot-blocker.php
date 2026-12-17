<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Handles blocking AI crawlers via robots.txt.
 *
 * The blocker is off by default. In 2026 blocking GPTBot, ClaudeBot and CCBot
 * out of the box works against the site owner: those agents are how a page gets
 * cited in AI answers. Site owners opt in, crawler by crawler.
 */
class Frank_SEO_Bot_Blocker {

	/**
	 * Crawlers this plugin knows how to block, grouped for the settings UI.
	 *
	 * Only user agents in this map can ever be written to robots.txt, so a
	 * tampered setting cannot inject arbitrary rules into the file.
	 *
	 * @return array
	 */
	public static function known_bots() {
		return array(
			'training' => array(
				'GPTBot'          => __( 'OpenAI training crawler', 'frank-website-seo-checker-and-audit' ),
				'ClaudeBot'       => __( 'Anthropic crawler', 'frank-website-seo-checker-and-audit' ),
				'anthropic-ai'    => __( 'Anthropic (legacy agent)', 'frank-website-seo-checker-and-audit' ),
				'Google-Extended' => __( 'Google AI training opt-out', 'frank-website-seo-checker-and-audit' ),
				'CCBot'           => __( 'Common Crawl', 'frank-website-seo-checker-and-audit' ),
				'Bytespider'      => __( 'ByteDance', 'frank-website-seo-checker-and-audit' ),
				'Diffbot'         => __( 'Diffbot', 'frank-website-seo-checker-and-audit' ),
				'Omgili'          => __( 'Omgili', 'frank-website-seo-checker-and-audit' ),
				'Omgilibot'       => __( 'Omgili (bot)', 'frank-website-seo-checker-and-audit' ),
				'ImagesiftBot'    => __( 'ImageSift', 'frank-website-seo-checker-and-audit' ),
				'FacebookBot'     => __( 'Meta AI crawler', 'frank-website-seo-checker-and-audit' ),
				'Amazonbot'       => __( 'Amazon', 'frank-website-seo-checker-and-audit' ),
				'cohere-ai'       => __( 'Cohere', 'frank-website-seo-checker-and-audit' ),
			),
			'assistants' => array(
				'ChatGPT-User'    => __( 'ChatGPT browsing on a user request', 'frank-website-seo-checker-and-audit' ),
				'OAI-SearchBot'   => __( 'OpenAI search index', 'frank-website-seo-checker-and-audit' ),
				'Claude-Web'      => __( 'Claude browsing (legacy)', 'frank-website-seo-checker-and-audit' ),
			),
		);
	}

	/**
	 * Flat list of blockable user agents.
	 *
	 * @return string[]
	 */
	public static function known_bot_names() {
		$names = array();
		foreach ( self::known_bots() as $group ) {
			$names = array_merge( $names, array_keys( $group ) );
		}
		return $names;
	}

	/**
	 * Keep only user agents this plugin knows about.
	 *
	 * @param mixed $bots Raw setting value.
	 * @return string[]
	 */
	public static function sanitize_bot_list( $bots ) {
		if ( ! is_array( $bots ) ) {
			return array();
		}
		$bots = array_map( 'sanitize_text_field', $bots );
		return array_values( array_intersect( $bots, self::known_bot_names() ) );
	}

	/**
	 * Register actions and filters.
	 */
	public function init() {
		add_filter( 'robots_txt', array( $this, 'filter_robots_txt' ), 10, 2 );
	}

	/**
	 * Append rules for the crawlers the owner chose to block.
	 *
	 * @param string $output The robots.txt output.
	 * @param bool   $public Whether the site is considered public.
	 * @return string
	 */
	public function filter_robots_txt( $output, $public ) {
		$settings = get_option( 'frank_seo_settings', array() );

		// Off unless the owner turned it on.
		$enabled = isset( $settings['enableAiBotBlocker'] ) ? (bool) $settings['enableAiBotBlocker'] : false;
		if ( ! $enabled ) {
			return $output;
		}

		$blocked = isset( $settings['aiBlockedBots'] ) && is_array( $settings['aiBlockedBots'] )
			? $settings['aiBlockedBots']
			: array();

		$blocked = self::sanitize_bot_list( $blocked );

		if ( empty( $blocked ) ) {
			return $output;
		}

		$rules = "\n# Frank SEO - AI crawler rules (chosen by the site owner)\n";
		foreach ( $blocked as $bot ) {
			$rules .= 'User-agent: ' . $bot . "\nDisallow: /\n";
		}
		$rules .= "\n";

		return $output . $rules;
	}
}
