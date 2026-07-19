import { useState } from "react";
import { toggleInArray } from "../utils";

/**
 * Small form-state helper shared by the modal forms.
 * Returns the current form object, the raw setter, a `field` factory that
 * builds an onChange handler for a text input, and a `toggle` helper that
 * adds/removes a value from an array-valued field.
 */
export default function useForm(initial) {
  const [form, setForm] = useState(initial);

  const field = key => e => setForm(p => ({ ...p, [key]: e.target.value }));

  const toggle = (key, value) =>
    setForm(p => ({ ...p, [key]: toggleInArray(p[key], value) }));

  return [form, setForm, field, toggle];
}
