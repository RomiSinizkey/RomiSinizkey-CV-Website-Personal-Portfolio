import { expect, test } from "vitest";
import { metadataTags, pageTitle } from "@/data/metadata";
import { profile } from "@/data/profile";

test("page titles", () => {
  expect(pageTitle()).toBe("Romi Sinizkey — Software Developer | Computer Science Student");
  expect(pageTitle("Projects")).toBe("Projects — Romi Sinizkey");
});

test("contact details stay out of the metadata", () => {
  const output = JSON.stringify(metadataTags());
  expect(output).not.toContain(profile.email);
  expect(output).not.toContain(profile.phone);
});

test("text from the profile cannot break out of a tag", () => {
  const attack = '</title></script><script>alert("x")</script>&';
  const tags = metadataTags({ ...profile, fullName: attack, shortDescription: attack });
  const inside = (tag: string) => tags.find((entry) => entry.tag === tag)?.children as string;

  expect(inside("title")).not.toContain("<");
  expect(inside("title")).toContain("&lt;/title&gt;");
  expect(inside("script")).not.toContain("<");
  expect(JSON.parse(inside("script")).name).toBe(attack); // still the same text once read
});
