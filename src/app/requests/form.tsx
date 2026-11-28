"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { submitRequest, previewRequest } from "@/features/requests/actions";

export function RequestForm({
  id,
  part,
  enabled,
  make,
  model,
  year,
}: {
  id: string;
  part: string;
  enabled: boolean;
  make: string;
  model: string;
  year: string;
}) {
  const [message, send, pending] = useActionState(
    enabled ? submitRequest : previewRequest,
    "",
  );
  return (
    <form className="sourcing-form" action={send}>
      <input type="hidden" name="id" value={id} />
      <fieldset>
        <legend>Your vehicle</legend>
        <label>
          Manufacturer
          <input
            required
            name="make"
            defaultValue={make}
            placeholder="e.g. Toyota"
            maxLength={80}
          />
        </label>
        <label>
          Model and trim
          <input
            required
            name="model"
            defaultValue={model}
            placeholder="e.g. Corolla LE"
            maxLength={100}
          />
        </label>
        <label>
          Manufacturing year
          <input
            type="number"
            required
            name="model_year"
            defaultValue={year}
            min={1886}
            max={new Date().getFullYear() + 1}
          />
        </label>
      </fieldset>
      <fieldset>
        <legend>The part</legend>
        <label>
          Part name
          <input required name="part" defaultValue={part} maxLength={160} />
        </label>
        <label>
          Part number (optional)
          <input name="part_number" maxLength={80} />
        </label>
        <label className="wide">
          Description (optional)
          <textarea
            name="description"
            rows={3}
            maxLength={1500}
            placeholder="Engine type, mounting position or markings on the original part"
          />
        </label>
        {enabled && (
          <label className="wide">
            Part photo (optional, up to 750 KB)
            <input
              name="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
            />
          </label>
        )}
      </fieldset>
      {enabled && (
        <fieldset>
          <legend>Contact details</legend>
          <label>
            Name
            <input
              name="customer_name"
              required
              maxLength={100}
              autoComplete="name"
            />
          </label>
          <label>
            Phone number
            <input
              name="phone"
              required
              type="tel"
              maxLength={25}
              autoComplete="tel"
            />
          </label>
        </fieldset>
      )}
      <Button disabled={pending}>
        {enabled ? "Send part request" : "Preview request"}
      </Button>
      {message && (
        <p role={enabled ? "alert" : "status"} className="notice">
          {message}
        </p>
      )}
    </form>
  );
}
