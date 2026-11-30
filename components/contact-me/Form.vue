<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import v from "~/config/validate";
import { Field } from "vee-validate";
import { appConfig } from "~/config/app";

const { t, locale } = useI18n();

const fields = [
  { name: "name", as: "input", type: "text", autocomplete: "name", wide: false },
  { name: "email", as: "input", type: "email", autocomplete: "email", wide: false },
  { name: "subject", as: "input", type: "text", autocomplete: "off", wide: true },
  { name: "message", as: "textarea", type: undefined, autocomplete: "off", wide: true },
] as const;

const contactMeFormSchema = toTypedSchema(
  v.object({
    name: v.string().min(1).max(256),
    email: v.string().email().min(1).max(320),
    subject: v.string().min(1).max(256),
    message: v.string().min(1).max(2048),
  })
);

const contactMeFormInitialValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const contactMeForm = useForm({
  validationSchema: contactMeFormSchema,
  keepValuesOnUnmount: true,
  initialValues: contactMeFormInitialValues,
});

const onSubmit = contactMeForm.handleSubmit(
  async () => {
    await handleSaveContact();
  },
  ({ errors }) => {
    const first = fields.find((field) => errors[field.name]);
    if (first) document.getElementById(first.name)?.focus();
  },
);

const { status: contactMeStatus, execute: handleSaveContact } = useAsyncData(
  "contactMe",
  async () => {
    await $fetch("/api/contacts", {
      method: "POST",
      body: JSON.stringify({
        name: contactMeForm.values?.name,
        email: contactMeForm.values?.email,
        subject: contactMeForm.values?.subject,
        message: contactMeForm.values?.message,
      }),
    });

    nextTick(() => {
      contactMeForm.resetForm();
    });
  },
  { immediate: false }
);

// The two common mistakes say how to fix them; anything else keeps the schema message
const errorText = (name: (typeof fields)[number]["name"], message: string) => {
  if (!contactMeForm.values[name]) return t("contact-me.form.required");
  return name === "email" ? t("contact-me.form.invalid-email") : message;
};

// Change the touched form fields depending on locale
watch(locale, () => {
  Object.keys(contactMeForm.values).forEach((field) => {
    if (contactMeForm.isFieldTouched(field as never)) {
      contactMeForm.validateField(field as never);
    }
  });
});
</script>

<template>
  <form class="grid sm:grid-cols-2 gap-x-6 gap-y-5" novalidate @submit="onSubmit">
    <Field v-for="field in fields" :key="field.name" v-slot="{ field: input, errorMessage }" :name="field.name">
      <div :class="field.wide ? 'sm:col-span-2' : ''">
        <label :for="field.name" class="block mb-2 text-sm font-medium">{{ $t(`contact-me.form.${field.name}`) }}</label>
        <component
          :is="field.as"
          :id="field.name"
          v-bind="input"
          :type="field.type"
          :autocomplete="field.autocomplete"
          required
          :aria-invalid="errorMessage ? true : undefined"
          :aria-describedby="errorMessage ? `${field.name}-error` : undefined"
          :disabled="contactMeStatus === 'pending'"
          class="field"
        />
        <p v-if="errorMessage" :id="`${field.name}-error`" class="mt-2 text-sm text-error-500">{{ errorText(field.name, errorMessage) }}</p>
      </div>
    </Field>

    <div class="sm:col-span-2">
      <button type="submit" class="btn-primary max-sm:w-full" :disabled="contactMeStatus === 'pending'">
        {{ $t(contactMeStatus === "pending" ? "contact-me.form.submitting" : "contact-me.form.submit") }}
      </button>
      <p role="status" class="mt-4 empty:hidden" :class="contactMeStatus === 'error' ? 'text-error-500' : ''">
        <template v-if="contactMeStatus === 'success'">{{ $t("contact-me.form.success") }}</template>
        <template v-else-if="contactMeStatus === 'error'">{{ $t("contact-me.form.error", { email: appConfig.contactMailAddress }) }}</template>
      </p>
    </div>
  </form>
</template>

<style lang="scss" scoped>
.field {
  @apply w-full h-12 px-4 rounded border border-muted bg-base-300 transition-colors hover:border-ink;

  &[aria-invalid] {
    @apply border-error-500;
  }
}

textarea.field {
  @apply block h-auto min-h-40 py-3 resize-y;
}
</style>
