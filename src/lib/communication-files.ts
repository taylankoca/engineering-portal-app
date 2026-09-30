import type { Communication } from "@/types";

export interface CommunicationFileLink {
  filename: string;
  extension: string;
  kind: "letter" | "attachment";
}

function getExtensionFromName(name?: string | null): string {
  if (!name) return "";
  const match = name.match(/\.([a-zA-Z0-9]+)$/);
  return match ? match[1].toUpperCase() : "";
}

export function getFileExtension(filenameOrUrl: string): string {
  const name = filenameOrUrl.includes("/")
    ? filenameOrUrl.split("/").pop()?.split("?")[0] || filenameOrUrl
    : filenameOrUrl;
  return getExtensionFromName(name);
}

function toFileLink(
  name: string | undefined,
  extension: string | null | undefined,
  kind: CommunicationFileLink["kind"],
): CommunicationFileLink {
  const filename = name || (kind === "letter" ? "mektup" : "ek");
  return {
    filename,
    extension: extension?.toUpperCase() || getExtensionFromName(filename),
    kind,
  };
}

export function resolveCommunicationFiles(communication: Communication): {
  letter: CommunicationFileLink | null;
  attachments: CommunicationFileLink[];
} {
  if (communication.letter_file || communication.attachment_files?.length) {
    const letter = communication.letter_file
      ? toFileLink(
          communication.letter_file.name,
          communication.letter_file.extension,
          "letter",
        )
      : null;

    const attachments = (communication.attachment_files || []).map((file) =>
      toFileLink(file.name, file.extension, "attachment"),
    );

    return { letter, attachments };
  }

  return { letter: null, attachments: [] };
}
