"use client";

import { useState, type FormEvent } from "react";
import type { Vehicle } from "../lib/vehicles";
import { CATEGORIES, type Category, type VehicleFields } from "../lib/staff";
import { VehicleImage } from "@/Components/ui";

type Props = {
  initial?: Vehicle;
  onSubmit: (f: VehicleFields) => void | Promise<void>;
  submitLabel: string;
  /** show the Active checkbox (edit mode) */
  showActive?: boolean;
};

type FormState = {
  make: string;
  model: string;
  category: Category;
  rate: string;
  availability: boolean;
};

/** Shared form for Add Vehicle and Edit Vehicle. */
export default function VehicleForm({ initial, onSubmit, submitLabel, showActive }: Props) {
  const [form, setForm] = useState<FormState>({
    make: initial?.make ?? "",
    model: initial?.model ?? "",
    category: (initial?.category ?? CATEGORIES[0]) as Category,
    rate: initial ? String(initial.rate) : "",
    availability: initial?.availability ?? true,
  });
  const [error, setError] = useState("");

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.make.trim() || !form.model.trim()) {
      setError("Make and model are required.");
      return;
    }
    const rate = Number(form.rate);
    if (!rate || rate <= 0) {
      setError("Enter a valid daily rate.");
      return;
    }
    setError("");
    onSubmit({
      make: form.make.trim(),
      model: form.model.trim(),
      category: form.category,
      rate,
      availability: form.availability,
    });
  };

  return (
    <form className="vform" onSubmit={submit}>
      <div className="vform-left">
        <VehicleImage size="lg" />
      </div>

      <div className="vform-right">
        <label className="field">
          Make
          <input className="input" value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} />
        </label>
        <label className="field">
          Model
          <input className="input" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
        </label>
        <label className="field">
          Vehicle Type
          <select
            className="input"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Vehicle Rate ($/day)
          <input
            className="input"
            type="number"
            min="0"
            step="0.01"
            value={form.rate}
            onChange={(e) => setForm({ ...form, rate: e.target.value })}
          />
        </label>
        {showActive && (
          <label className="check">
            <input
              type="checkbox"
              checked={form.availability}
              onChange={(e) => setForm({ ...form, availability: e.target.checked })}
            />
            Active (visible to customers)
          </label>
        )}

        {error && <p className="error">{error}</p>}

        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}