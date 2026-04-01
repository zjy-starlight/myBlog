import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const postsDir = path.resolve("src/content/posts");

if (!fs.existsSync(postsDir)) {
    console.error(`未找到文章目录: ${postsDir}`);
    process.exit(1);
}

const files = fs.readdirSync(postsDir).filter((file) => file.endsWith(".md"));
const seen = new Map();

for (const file of files) {
    const fullPath = path.join(postsDir, file);
    const raw = fs.readFileSync(fullPath, "utf-8");
    const { data } = matter(raw);
    const slug = data.slug ?? file.replace(/\.md$/, "");

    if (seen.has(slug)) {
        console.error(`Slug 冲突: ${slug} -> ${seen.get(slug)} 与 ${file}`);
        process.exit(1);
    }

    seen.set(slug, file);
}

console.log("内容校验通过：未发现 slug 冲突");
