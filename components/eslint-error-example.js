import { useState } from "react";

export default function EslintErrorExample({ enabled }) {
  if (enabled) {
    useState(0);
  }
  return null;
}
