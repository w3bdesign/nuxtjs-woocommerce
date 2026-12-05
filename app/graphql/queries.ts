import { gql } from "@apollo/client/core";
import { CART_FIELDS, PRODUCT_CARD_FIELDS } from "./fragments";

export const PRODUCTS_QUERY = gql`
  query Products($first: Int = 24) {
    products(first: $first) {
      nodes {
        ...ProductCardFields
      }
    }
  }
  ${PRODUCT_CARD_FIELDS}
`;

export const CATEGORIES_QUERY = gql`
  query Categories {
    productCategories(first: 50, where: { hideEmpty: true }) {
      nodes {
        databaseId
        name
        slug
        count
      }
    }
  }
`;

export const CATEGORY_PRODUCTS_QUERY = gql`
  query CategoryProducts($slug: ID!) {
    productCategory(id: $slug, idType: SLUG) {
      databaseId
      name
      slug
      description
      products(first: 50) {
        nodes {
          ...ProductCardFields
        }
      }
    }
  }
  ${PRODUCT_CARD_FIELDS}
`;

export const PRODUCT_QUERY = gql`
  query Product($slug: ID!) {
    product(id: $slug, idType: SLUG) {
      ...ProductCardFields
      description
      shortDescription
      galleryImages {
        nodes {
          sourceUrl
          altText
        }
      }
      productCategories {
        nodes {
          name
          slug
        }
      }
      ... on SimpleProduct {
        stockStatus
        stockQuantity
      }
      ... on VariableProduct {
        stockStatus
        stockQuantity
        variations(first: 100) {
          nodes {
            databaseId
            name
            stockStatus
            stockQuantity
            purchasable
            onSale
            price
            salePrice
            regularPrice
          }
        }
      }
    }
  }
  ${PRODUCT_CARD_FIELDS}
`;

export const CART_QUERY = gql`
  query Cart {
    cart {
      ...CartFields
    }
  }
  ${CART_FIELDS}
`;
