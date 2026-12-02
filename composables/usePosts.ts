// Posts are written in Portuguese in content/blog; a translation lives at the same path under content/en.
// The address stays /blog/<slug>, and the language of the site picks the version.
export type PostItem = {
  path: string;
  title: string;
  description: string;
  date?: string;
  tags?: string[];
  image?: string;
  imageAlt?: string;
  /** Languages this post exists in, the original first */
  langs: LangCode[];
  /** The version shown is in the language of the site */
  translated: boolean;
};

const FIELDS = ["path", "title", "description", "date", "tags", "image", "imageAlt"] as const;

export function usePosts(key: string, tag?: MaybeRefOrGetter<string | undefined>) {
  const { locale } = useI18n();
  const { data } = useAsyncData(
    () => `${key}-${toValue(tag) ?? ""}`,
    async () => {
      const filter = (prefix: string) => {
        let query = queryCollection("content").where("path", "LIKE", `${prefix}/blog/%`);
        const value = toValue(tag);
        // Tags are stored as a JSON array, so match the quoted value
        if (value) query = query.where("tags", "LIKE", `%"${value}"%`);
        return query.order("date", "DESC").select(...FIELDS).all();
      };
      const [original, english] = await Promise.all([filter(""), filter("/en")]);
      return { original, english };
    },
  );
  return computed<PostItem[]>(() =>
    (data.value?.original ?? []).map((post) => {
      const en = data.value!.english.find((e) => e.path === `/en${post.path}`);
      const shown = locale.value === "en" && en ? { ...en, path: post.path, image: en.image ?? post.image, imageAlt: en.imageAlt ?? post.imageAlt } : post;
      return { ...shown, langs: en ? ["pt", "en"] : ["pt"], translated: shown !== post || locale.value === "pt" };
    }),
  );
}
