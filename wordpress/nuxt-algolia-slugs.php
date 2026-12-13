<?php
/**
 * Plugin Name: Nuxt WooCommerce Algolia Slugs
 * Description: Include the WooCommerce product slug in WP Algolia Woo Indexer records.
 */

defined( 'ABSPATH' ) || exit;

add_filter(
	'algowoo_product_record',
	static function ( array $record, WC_Product $product ): array {
		$record['product_slug'] = $product->get_slug();
		return $record;
	},
	10,
	2
);
