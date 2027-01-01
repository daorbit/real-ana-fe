import type { Requester } from "../types";
import { presetAvatar } from "./avatars";

export const SAMPLE_CUSTOMER_ID = "ananya";

export const PEOPLE = {
  ananya: {
    id: "ananya",
    name: "Ananya Rao",
    email: "ananya@northwind.example",
    workspace: "Northwind Studio",
    plan: "Starter",
    avatar: presetAvatar("notionists_mia"),
  },
  dev: {
    id: "dev",
    name: "Dev Malhotra",
    email: "dev@brightcart.example",
    workspace: "Brightcart",
    plan: "Pro",
    avatar: presetAvatar("notionists_noah"),
  },
  sara: {
    id: "sara",
    name: "Sara Thomas",
    email: "sara@lumenclinic.example",
    workspace: "Lumen Clinic",
    plan: "Free",
    avatar: presetAvatar("notionists_ella"),
  },
  imran: {
    id: "imran",
    name: "Imran Qureshi",
    email: "imran@stackyard.example",
    workspace: "Stackyard",
    plan: "Pro",
    avatar: presetAvatar("notionists_quinn"),
  },
  leena: {
    id: "leena",
    name: "Leena Joseph",
    email: "leena@petalhouse.example",
    workspace: "Petal House",
    plan: "Starter",
    avatar: presetAvatar("notionists_ava"),
  },
  arjun: {
    id: "arjun",
    name: "Arjun Nair",
    email: "arjun@fieldnote.example",
    workspace: "Fieldnote",
    plan: "Free",
    avatar: presetAvatar("notionists_riley"),
  },
} satisfies Record<string, Requester>;
