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
  <form v-auto-animate class="grid sm:grid-cols-2 gap-x-6 gap-y-5" novalidate @submit="onSubmit">
    <Field v-for="field in fields" :key="field.name" v-slot="{ field: input, errorMessage }" :name="field.name">
      <div v-auto-animate :class="field.wide ? 'sm:col-span-2' : ''">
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
        <svg v-if="contactMeStatus === 'pending'" viewBox="0 0 44 14" class="w-11 ml-3" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
          <path class="scribble" pathLength="1" d="M2 9c6-9 10-9 10-1s6 6 9-2 8-5 8 1 5 6 13-3" />
        </svg>
      </button>
      <div v-auto-animate role="status">
        <p v-if="contactMeStatus === 'success'" class="flex items-center gap-3 mt-4 text-lg">
          <svg viewBox="0 0 28 24" class="w-7 shrink-0 text-primary-500" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path class="stroke" pathLength="1" d="M3 13c3 2 5 5 6.500 8C13 13 18 6 25 3" />
          </svg>
          {{ $t("contact-me.form.success") }}
        </p>
        <p v-else-if="contactMeStatus === 'error'" class="mt-4 text-error-500">
          {{ $t("contact-me.form.error", { email: appConfig.contactMailAddress }) }}
        </p>
      </div>
    </div>
  </form>
</template>

<style lang="scss" scoped>
.field {
  @apply w-full h-12 px-4 rounded border border-muted bg-base-300 hover:border-ink;
  // The blue line under the field is drawn while it has the focus
  background: linear-gradient(var(--primary-500), var(--primary-500)) 0 100% / 0 3px no-repeat var(--base-300);
  transition:
    background-size 0.35s cubic-bezier(0.2, 0.7, 0.2, 1),
    border-color 0.2s;

  &:focus {
    background-size: 100% 3px;
  }

  &[aria-invalid] {
    @apply border-error-500;
  }
}

textarea.field {
  @apply block h-auto min-h-40 py-3 resize-y;
}
</style>
