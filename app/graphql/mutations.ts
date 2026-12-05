import { gql } from "@apollo/client/core";
import { CART_FIELDS } from "./fragments";

export const ADD_TO_CART_MUTATION = gql`
  mutation AddToCart($input: AddToCartInput!) {
    addToCart(input: $input) {
      cartItem {
        key
      }
      cart {
        ...CartFields
      }
    }
  }
  ${CART_FIELDS}
`;

export const UPDATE_ITEM_QUANTITIES_MUTATION = gql`
  mutation UpdateItemQuantities($input: UpdateItemQuantitiesInput!) {
    updateItemQuantities(input: $input) {
      cart {
        ...CartFields
      }
    }
  }
  ${CART_FIELDS}
`;

export const EMPTY_CART_MUTATION = gql`
  mutation EmptyCart {
    removeItemsFromCart(input: { all: true }) {
      cart {
        ...CartFields
      }
    }
  }
  ${CART_FIELDS}
`;

export const CHECKOUT_MUTATION = gql`
  mutation Checkout($input: CheckoutInput!) {
    checkout(input: $input) {
      result
      redirect
      order {
        orderNumber
      }
    }
  }
`;
