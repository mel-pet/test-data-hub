"use client";

import { useState } from "react";
import { FILE_KINDS, type FileFormat, type FileKind } from "@/lib/fileTypes";
import { TEST_FILES } from "@/lib/files/catalog";
import { NO_FILTERS, SIZE_STEPS, searchFiles, sizeStepLabel, type Filters, type SizeStep } from "@/lib/files/search";
import FileRow from "./FileRow";
import FilterDropdown from "./FilterDropdown";
import styles from "./Search.module.css";

const KIND_LABELS: Record<FileKind, string> = { image: "Image", video: "Video", audio: "Audio" };
const KINDS = Object.keys(FILE_KINDS) as FileKind[];

// The types of the chosen Format, or all 9 when no Format is chosen (SRCH-3).
function formatsOf(kind: FileKind | null): readonly FileFormat[] {
  return kind ? FILE_KINDS[kind] : KINDS.flatMap((k) => [...FILE_KINDS[k]]);
}

export default function FileSearch() {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const update = (change: Partial<Filters>) => setFilters((current) => ({ ...current, ...change }));

  const results = searchFiles(TEST_FILES, filters);
  const isFiltered =
    !!filters.name || !!filters.kind || filters.formats.length > 0 || !!filters.size;

  function changeKind(kind: FileKind | null) {
    // Keep only the ticked types that belong to the new Format: MP4 makes no sense for Image.
    const allowed = formatsOf(kind);
    update({ kind, formats: filters.formats.filter((format) => allowed.includes(format)) });
  }

  return (
    <>
      <input
        type="search"
        className={styles.input}
        aria-label="File name"
        placeholder="Search by file name"
        value={filters.name}
        onChange={(event) => update({ name: event.target.value })}
      />

      <div className={styles.filters}>
        <FilterDropdown
          label="Format"
          options={KINDS.map((kind) => ({ value: kind, label: KIND_LABELS[kind] }))}
          selected={filters.kind ? [filters.kind] : []}
          onChange={([kind]) => changeKind((kind as FileKind) ?? null)}
        />
        <FilterDropdown
          label="Type"
          multiple
          // Under headings, because not everyone knows that PNG is an image.
          options={(filters.kind ? [filters.kind] : KINDS).flatMap((kind) =>
            FILE_KINDS[kind].map((format) => ({
              value: format,
              label: format.toUpperCase(),
              group: KIND_LABELS[kind],
            })),
          )}
          selected={filters.formats}
          onChange={(formats) => update({ formats: formats as FileFormat[] })}
        />
        <FilterDropdown
          label="Size"
          options={SIZE_STEPS.map((step) => ({ value: String(step), label: sizeStepLabel(step) }))}
          selected={filters.size ? [String(filters.size)] : []}
          onChange={([size]) => update({ size: size ? (Number(size) as SizeStep) : null })}
        />
        {isFiltered && (
          <button type="button" className={styles.clear} onClick={() => setFilters(NO_FILTERS)}>
            Clear all
          </button>
        )}
      </div>

      <p role="status" className={styles.count}>
        {results.length === 0
          ? "No files found. Try another name or fewer filters."
          : `${results.length} ${results.length === 1 ? "file" : "files"}`}
      </p>

      {results.length > 0 && (
        <ul aria-label="Files" className={styles.results}>
          {results.map((file) => (
            <FileRow key={file.name} file={file} />
          ))}
        </ul>
      )}
    </>
  );
}
