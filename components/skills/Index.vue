<script lang="ts" setup>
// Real products carry their real icon; practices and standards use a generic one that explains them
// `size` evens out the icons whose drawing has margin around it, and `label` is the key of a translated name
type Item = { name: string; label?: string; icon: string; color?: string; size?: number; egg?: "receipt" | "rabbit" | "eyes" };

const stacks: { name: string; items: Item[] }[] = [
  {
    name: "backend",
    items: [
      { name: "TypeScript", icon: "logos:typescript-icon" },
      { name: "Node.js", icon: "logos:nodejs-icon" },
      { name: "Nitro", icon: "unjs:nitro" },
      { name: "Express", icon: "simple-icons:express" },
      { name: "Nest", icon: "logos:nestjs" },
      { name: "Prisma", icon: "skill-icons:prisma" },
      { name: "TypeORM", icon: "simple-icons:typeorm", color: "#e83524" },
      { name: "MySQL", icon: "logos:mysql-icon" },
      { name: "PostgreSQL", icon: "logos:postgresql" },
      { name: "MongoDB", icon: "logos:mongodb-icon" },
      { name: "Redis", icon: "logos:redis" },
      { name: "RabbitMQ", icon: "logos:rabbitmq-icon", egg: "rabbit" },
      { name: "MQTT", icon: "simple-icons:mqtt", color: "#660066" },
      { name: "Docker", icon: "logos:docker-icon" },
      { name: "OpenAPI", icon: "logos:swagger" },
      { name: "Stripe", icon: "simple-icons:stripe", color: "#635bff" },
      { name: "RESTful", icon: "vscode-icons:file-type-rest", size: 24 },
      { name: "WebSockets", icon: "fluent-color:link-multiple-24", size: 25 },
      { name: "Microservices", label: "microservices", icon: "fluent-color:org-24", size: 26 },
    ],
  },
  {
    name: "frontend",
    items: [
      { name: "Vue", icon: "logos:vue" },
      { name: "React", icon: "logos:react" },
      { name: "Nuxt", icon: "logos:nuxt-icon" },
      { name: "Next.js", icon: "logos:nextjs-icon" },
      { name: "Tailwind", icon: "logos:tailwindcss-icon" },
      { name: "Pinia", icon: "logos:pinia" },
      { name: "shadcn/ui", icon: "simple-icons:shadcnui" },
      { name: "PWA", icon: "simple-icons:pwa", color: "#5a0fc8" },
    ],
  },
  {
    name: "mobile",
    items: [
      { name: "Android", icon: "logos:android-icon" },
      { name: "Kotlin", icon: "logos:kotlin-icon" },
      { name: "Jetpack Compose", icon: "devicon:jetpackcompose" },
      { name: "React Native", icon: "logos:react" },
      { name: "Expo", icon: "simple-icons:expo" },
      { name: "Capacitor", icon: "devicon:capacitor" },
      { name: "Firebase", icon: "logos:firebase-icon" },
    ],
  },
  {
    name: "payments",
    items: [
      { name: "Pix", icon: "simple-icons:pix", color: "#23a094" },
      { name: "TEF", icon: "site:card-terminal", size: 24 },
      { name: "ISO 8583", icon: "site:globe-check", size: 25, egg: "receipt" },
      { name: "PCI DSS", icon: "fluent-color:shield-checkmark-24", size: 25 },
      { name: "SSL Pinning", icon: "fluent-color:lock-closed-24", size: 25 },
    ],
  },
  {
    name: "miscellaneous",
    items: [
      { name: "AWS", icon: "logos:aws" },
      { name: "Cloudflare", icon: "logos:cloudflare-icon" },
      { name: "Git Flow", icon: "logos:git-icon" },
      { name: "Jest", icon: "logos:jest" },
      { name: "Vitest", icon: "logos:vitest" },
      { name: "Playwright", icon: "logos:playwright" },
      { name: "CI/CD", icon: "fluent-emoji-flat:infinity", size: 24 },
      { name: "GitHub Actions", icon: "devicon:githubactions" },
      { name: "Observability", label: "observability", icon: "logos:opentelemetry-icon", egg: "eyes" },
      { name: "Sentry", icon: "simple-icons:sentry", color: "#362d59" },
      { name: "TDD", icon: "fluent-emoji-flat:test-tube", size: 24 },
    ],
  },
];
</script>

<template>
  <section id="skills" v-current class="section bg-base-200">
    <div class="wrap">
      <h2 v-reveal class="title">{{ $t("skills.title") }}</h2>

      <dl class="mt-12">
        <div
          v-for="stack in stacks"
          :key="stack.name"
          v-reveal:line
          class="rule grid lg:grid-cols-[12rem_1fr] gap-x-6 gap-y-4 py-6"
        >
          <dt class="text-xl">{{ $t(`skills.${stack.name}`) }}</dt>
          <dd>
            <ul v-reveal:items role="list" class="flex flex-wrap gap-x-7 gap-y-3">
              <li v-for="(item, i) in stack.items" :key="item.name" class="tech relative flex items-center gap-2 text-lg" :style="{ '--i': i }">
                <Icon
                  :name="item.icon"
                  :size="item.size ?? 20"
                  :style="item.color ? { color: item.color } : undefined"
                  aria-hidden="true"
                />
                <span translate="no">{{ item.label ? $t(`skills.${item.label}`) : item.name }}</span>
                <SkillsReceipt v-if="item.egg === 'receipt'" />
                <SkillsRabbit v-else-if="item.egg === 'rabbit'" />
                <SkillsEyes v-else-if="item.egg === 'eyes'" />
              </li>
            </ul>
          </dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style lang="scss">
// The button of an easter egg covers the whole <li>
.tech .hatch {
  display: grid;
  margin-left: -0.125rem;

  &::after {
    content: "";
    position: absolute;
    inset: -0.25rem;
  }
}
</style>
