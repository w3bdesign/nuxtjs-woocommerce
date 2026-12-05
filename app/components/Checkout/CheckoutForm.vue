<script setup lang="ts">
import { useForm } from "vee-validate";
import { object, string } from "yup";
import type { BillingDetails } from "~/composables/useCheckout";

const COUNTRIES = [
  { code: "NO", name: "Norway" },
  { code: "SE", name: "Sweden" },
  { code: "DK", name: "Denmark" },
  { code: "FI", name: "Finland" },
  { code: "DE", name: "Germany" },
  { code: "GB", name: "United Kingdom" },
  { code: "US", name: "United States" },
] as const;

const schema = object({
  firstName: string().trim().required("Enter your first name"),
  lastName: string().trim().required("Enter your last name"),
  email: string().trim().required("Enter your email").email("Enter an email like name@example.com"),
  phone: string()
    .trim()
    .required("Enter a phone number for delivery updates")
    .matches(/^\+?[\d\s()-]{6,20}$/, "Use digits, spaces and an optional leading +"),
  address1: string().trim().required("Enter your street address"),
  address2: string().trim().optional(),
  postcode: string().trim().required("Enter your postcode").max(12, "That postcode looks too long"),
  city: string().trim().required("Enter your town or city"),
  country: string().required("Choose a country"),
});

const { defineField, handleSubmit, errors, submitCount } = useForm<BillingDetails>({
  validationSchema: schema,
  initialValues: { country: "NO" },
});

// Validate on blur until the first submit, then on every change.
const config = () => ({ validateOnModelUpdate: submitCount.value > 0, validateOnBlur: true });
const [firstName, firstNameAttrs] = defineField("firstName", config);
const [lastName, lastNameAttrs] = defineField("lastName", config);
const [email, emailAttrs] = defineField("email", config);
const [phone, phoneAttrs] = defineField("phone", config);
const [address1, address1Attrs] = defineField("address1", config);
const [address2, address2Attrs] = defineField("address2", config);
const [postcode, postcodeAttrs] = defineField("postcode", config);
const [city, cityAttrs] = defineField("city", config);
const [country, countryAttrs] = defineField("country", config);

const { placeOrder, submitting, error } = useCheckout();
const cart = useCartStore();

const form = useTemplateRef<HTMLFormElement>("form");

// On an invalid submit, move focus to the first invalid field in reading order.
const onSubmit = handleSubmit(
  (values) => placeOrder(values),
  async () => {
    await nextTick();
    form.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  },
);
</script>

<template>
  <form ref="form" novalidate class="space-y-10" @submit="onSubmit">
    <fieldset class="grid gap-5 sm:grid-cols-2">
      <legend class="mb-5 font-display text-title font-bold">Contact</legend>
      <CheckoutField v-model="email" v-bind="emailAttrs" name="email" label="Email" type="email" autocomplete="billing email" :error="errors.email" full />
      <CheckoutField v-model="phone" v-bind="phoneAttrs" name="phone" label="Phone" type="tel" autocomplete="billing tel" :error="errors.phone" full />
    </fieldset>

    <fieldset class="grid gap-5 sm:grid-cols-2">
      <legend class="mb-5 font-display text-title font-bold">Delivery address</legend>
      <CheckoutField v-model="firstName" v-bind="firstNameAttrs" name="firstName" type="text" label="First name" autocomplete="billing given-name" :error="errors.firstName" />
      <CheckoutField v-model="lastName" v-bind="lastNameAttrs" name="lastName" type="text" label="Last name" autocomplete="billing family-name" :error="errors.lastName" />
      <CheckoutField v-model="address1" v-bind="address1Attrs" name="address1" type="text" label="Street address" autocomplete="billing address-line1" :error="errors.address1" full />
      <CheckoutField v-model="address2" v-bind="address2Attrs" name="address2" type="text" label="Apartment, suite, etc." autocomplete="billing address-line2" optional full />
      <CheckoutField v-model="postcode" v-bind="postcodeAttrs" name="postcode" type="text" label="Postcode" autocomplete="billing postal-code" :error="errors.postcode" />
      <CheckoutField v-model="city" v-bind="cityAttrs" name="city" type="text" label="Town or city" autocomplete="billing address-level2" :error="errors.city" />
      <CheckoutField v-model="country" v-bind="countryAttrs" as="select" name="country" label="Country" autocomplete="billing country" :error="errors.country" full>
        <option v-for="c in COUNTRIES" :key="c.code" :value="c.code">{{ c.name }}</option>
      </CheckoutField>
    </fieldset>

    <fieldset>
      <legend class="mb-4 font-display text-title font-bold">Payment</legend>
      <div class="flex items-start gap-3 rounded-xs border border-ink p-4">
        <Icon name="lucide:banknote" class="mt-0.5 size-5 shrink-0" />
        <div>
          <p class="text-sm font-medium">Cash on delivery</p>
          <p class="mt-0.5 text-sm text-ink-2">Pay when your order arrives. This demo store doesn't take card payments.</p>
        </div>
      </div>
    </fieldset>

    <div class="space-y-3">
      <p v-if="error" role="alert" class="rounded-xs border border-danger px-4 py-3 text-sm text-danger">{{ error }}</p>
      <BaseButton type="submit" size="lg" block :loading="submitting" :disabled="cart.isEmpty">Place order</BaseButton>
      <p class="text-center text-xs text-ink-2">Demo store: orders are recorded but never shipped.</p>
    </div>
  </form>
</template>
