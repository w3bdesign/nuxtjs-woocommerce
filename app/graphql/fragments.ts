import { gql } from "@apollo/client/core";

export const PRODUCT_CARD_FIELDS = gql`
  fragment ProductCardFields on Product {
    databaseId
    name
    slug
    onSale
    type
    image {
      sourceUrl
      altText
    }
    ... on SimpleProduct {
      price
      regularPrice
      salePrice
    }
    ... on VariableProduct {
      price
      regularPrice
      salePrice
    }
  }
`;

export const CART_FIELDS = gql`
  fragment CartFields on Cart {
    subtotal
    total
    totalTax
    shippingTotal
    discountTotal
    contents {
      itemCount
      nodes {
        key
        quantity
        total
        subtotal
        product {
          node {
            databaseId
            name
            slug
            type
            image {
              sourceUrl
              altText
            }
          }
        }
        variation {
          node {
            databaseId
            name
            price
            image {
              sourceUrl
              altText
            }
          }
        }
      }
    }
  }
`;
