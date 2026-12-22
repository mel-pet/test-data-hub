"use client";

import { useEffect, useState } from "react";
import { FILE_KINDS, KIND_LABELS, type FileFormat, type FileKind } from "@/lib/fileTypes";
import { TEST_FILES, type TestFile } from "@/lib/files/catalog";
import { NO_FILTERS, SIZE_STEPS, searchFiles, sizeStepLabel, type Filters, type SizeStep } from "@/lib/files/search";
import { FILES_CHANGED, listUploads } from "@/lib/files/uploads";
import FileRow from "./FileRow";
import FilterDropdown from "./FilterDropdown";
import styles from "./Search.module.css";

const KINDS = Object.keys(FILE_KINDS) as FileKind[];

export default function FileSearch() {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const update = (change: Partial<Filters>) => setFilters((current) => ({ ...current, ...change }));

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

  // The Type list shows only the types of the ticked Formats, or all 9 when none is ticked (SRCH-3).
  const kindsInTypeList = (kinds: FileKind[]) =>
    KINDS.filter((kind) => kinds.length === 0 || kinds.includes(kind));

  function changeKinds(kinds: FileKind[]) {
    // Keep only the ticked types that belong to the ticked Formats: MP4 makes no sense for Image.
    const allowed: FileFormat[] = kindsInTypeList(kinds).flatMap((kind) => [...FILE_KINDS[kind]]);
    update({ kinds, formats: filters.formats.filter((format) => allowed.includes(format)) });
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
          selected={filters.kinds}
          onChange={(kinds) => changeKinds(kinds as FileKind[])}
        />
        <FilterDropdown
          label="Type"
          // Under headings, because not everyone knows that PNG is an image.
          options={kindsInTypeList(filters.kinds).flatMap((kind) =>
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
          wide
          options={SIZE_STEPS.map((step) => ({ value: String(step), label: sizeStepLabel(step) }))}
          selected={filters.sizes.map(String)}
          onChange={(sizes) => update({ sizes: sizes.map((size) => Number(size) as SizeStep) })}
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
