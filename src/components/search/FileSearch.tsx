"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { FILE_KINDS, KIND_LABELS, kindOf, type FileFormat, type FileKind } from "@/lib/fileTypes";
import { TEST_FILES, type TestFile } from "@/lib/files/catalog";
import {
  NO_FILTERS,
  SIZE_STEPS,
  mismatchText,
  mismatchedFormats,
  searchFiles,
  sizeStepLabel,
  type Filters,
  type SizeStep,
} from "@/lib/files/search";
import { FILES_CHANGED } from "@/lib/files/deletedFiles";
import { listUploads } from "@/lib/files/uploads";
import FileRow from "./FileRow";
import FilterDropdown from "./FilterDropdown";
import styles from "./Search.module.css";

const KINDS = Object.keys(FILE_KINDS) as FileKind[];

export default function FileSearch() {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const update = (change: Partial<Filters>) => setFilters((current) => ({ ...current, ...change }));

  const nameField = useRef<HTMLInputElement>(null);

  // A button that clears something disappears after it, so the keyboard focus needs a new place.
  // Not after a tap or a mouse click (detail is 0 only without them): a phone would open its keyboard.
  function moveFocus(event: MouseEvent) {
    if (event.detail === 0) nameField.current?.focus();
  }

  const [uploads, setUploads] = useState<TestFile[]>([]);
  const [uploadsFailed, setUploadsFailed] = useState(false);

  // Files uploaded by users are loaded when the page opens, and again when one is deleted.
  useEffect(() => {
    let isCurrent = true;
    const load = () =>
      listUploads().then(
        (files) => {
          if (!isCurrent) return;
          setUploads(files);
          setUploadsFailed(false);
        },
        () => isCurrent && setUploadsFailed(true),
      );
    load();
    window.addEventListener(FILES_CHANGED, load);
    return () => {
      isCurrent = false;
      window.removeEventListener(FILES_CHANGED, load);
    };
  }, []);

  const results = searchFiles([...uploads, ...TEST_FILES], filters);
  const isFiltered =
    !!filters.name || filters.kinds.length > 0 || filters.formats.length > 0 || filters.sizes.length > 0;

  // Changing the Format never changes the ticked types. Those that do not fit it are pointed out instead (SRCH-12).
  const mismatched = mismatchedFormats(filters);
  const nothingFits = mismatched.length > 0 && mismatched.length === filters.formats.length;

  // The Type list shows the types of the ticked Formats, or all 9 when none is ticked (SRCH-3).
  // Ticked types that do not fit stay in it, so that they can be seen and unticked.
  const typeOptions = KINDS.flatMap((kind) => [...FILE_KINDS[kind]]).filter(
    (format) =>
      filters.kinds.length === 0 || filters.kinds.includes(kindOf(format)) || mismatched.includes(format),
  );

  return (
    <>
      <input
        ref={nameField}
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
          selected={filters.kinds}
          onChange={(kinds) => update({ kinds: kinds as FileKind[] })}
        />
        <FilterDropdown
          label="Type"
          // Under headings, because not everyone knows that PNG is an image.
          options={typeOptions.map((format) => ({
            value: format,
            label: format.toUpperCase(),
            group: KIND_LABELS[kindOf(format)],
          }))}
          problemId={mismatched.length > 0 ? "type-mismatch" : undefined}
          selected={filters.formats}
          onChange={(formats) => update({ formats: formats as FileFormat[] })}
        />
        <FilterDropdown
          label="Size"
          wide
          options={SIZE_STEPS.map((step) => ({ value: String(step), label: sizeStepLabel(step) }))}
          selected={filters.sizes.map(String)}
          onChange={(sizes) => update({ sizes: sizes.map((size) => Number(size) as SizeStep) })}
        />
        {isFiltered && (
          <button
            type="button"
            className={styles.clear}
            onClick={(event) => {
              setFilters(NO_FILTERS);
              moveFocus(event);
            }}
          >
            Clear all
          </button>
        )}
      </div>

      <div className={mismatched.length > 0 ? styles.mismatch : undefined}>
        <p role="status" id="type-mismatch">
          {mismatched.length > 0 && mismatchText(mismatched, KINDS.filter((kind) => filters.kinds.includes(kind)))}
        </p>
        {mismatched.length > 0 && (
          <button
            type="button"
            className={styles.clear}
            onClick={(event) => {
              update({ formats: filters.formats.filter((format) => !mismatched.includes(format)) });
              moveFocus(event);
            }}
          >
            {nothingFits ? "Reset Type" : `Remove ${mismatched.map((format) => format.toUpperCase()).join(", ")}`}
          </button>
        )}
      </div>

      {/* When no ticked type fits the Format, the message above already explains the empty list. */}
      {!nothingFits && (
        <p role="status" className={styles.count}>
          {results.length === 0
            ? "No files found. Try another name or fewer filters."
            : `${results.length} ${results.length === 1 ? "file" : "files"}`}
        </p>
      )}

      {uploadsFailed && (
        <p role="alert" className={styles.uploadsError}>
          Files uploaded by users could not be loaded. Check your connection and refresh the page.
        </p>
      )}

      {results.length > 0 && (
        <ul aria-label="Files" className={styles.results}>
          {results.map((file) => (
            <FileRow key={file.uploadId ?? file.name} file={file} />
          ))}
        </ul>
      )}
    </>
  );
}
