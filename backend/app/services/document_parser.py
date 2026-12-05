import io
import os
import pdfplumber
import docx
from typing import Dict, Any


class DocumentParsingError(Exception):
    """Raised when document extraction fails due to malformed, empty, or unreadable content."""
    pass


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """
    Extracts text from a PDF document in memory using pdfplumber.
    Validates magic bytes and handles malformed or scanned/empty documents.
    """
    if len(file_bytes) == 0:
        raise DocumentParsingError("Uploaded PDF file is completely empty (0 bytes).")
    
    # Defensive magic byte check: valid PDFs begin with %PDF
    if not file_bytes.startswith(b"%PDF"):
        raise DocumentParsingError("File is corrupted or not a valid PDF document (missing %PDF header).")

    stream = io.BytesIO(file_bytes)
    try:
        text_chunks = []
        with pdfplumber.open(stream) as pdf:
            if len(pdf.pages) == 0:
                raise DocumentParsingError("PDF file contains 0 pages.")
            
            for page_num, page in enumerate(pdf.pages, start=1):
                page_text = page.extract_text()
                if page_text:
                    text_chunks.append(page_text.strip())

        full_text = "\n\n".join(text_chunks).strip()
        if not full_text:
            raise DocumentParsingError(
                "PDF contains no extractable text. The document may be empty, image-only/scanned, or password-protected."
            )
        return full_text
    except DocumentParsingError:
        raise
    except Exception as exc:
        raise DocumentParsingError(f"Failed to parse PDF document: {str(exc)}") from exc
    finally:
        stream.close()


def extract_text_from_docx(file_bytes: bytes) -> str:
    """
    Extracts text from a DOCX document in memory using python-docx.
    Validates magic bytes (PK zip archive) and handles empty or corrupted files.
    """
    if len(file_bytes) == 0:
        raise DocumentParsingError("Uploaded DOCX file is completely empty (0 bytes).")
    
    # Defensive magic byte check: DOCX is an OpenXML ZIP archive starting with PK\x03\x04
    if not file_bytes.startswith(b"PK\x03\x04"):
        raise DocumentParsingError("File is corrupted or not a valid DOCX document (missing PK zip header).")

    stream = io.BytesIO(file_bytes)
    try:
        doc = docx.Document(stream)
        
        paragraphs = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
        
        # Also extract table text if present
        table_chunks = []
        for table in doc.tables:
            for row in table.rows:
                row_cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if row_cells:
                    table_chunks.append(" | ".join(row_cells))

        all_text = "\n".join(paragraphs + table_chunks).strip()
        if not all_text:
            raise DocumentParsingError("DOCX document contains no readable text or is empty.")
        return all_text
    except DocumentParsingError:
        raise
    except Exception as exc:
        raise DocumentParsingError(f"Failed to parse DOCX document: {str(exc)}") from exc
    finally:
        stream.close()


def parse_resume_document(filename: str, file_bytes: bytes, max_size_bytes: int) -> Dict[str, Any]:
    """
    Sanitizes, validates, and parses an uploaded resume document in memory.
    Returns extraction statistics and clean extracted text.
    """
    if not filename:
        raise DocumentParsingError("Filename cannot be empty.")
    
    # Check file size limit
    if len(file_bytes) > max_size_bytes:
        max_mb = max_size_bytes / (1024 * 1024)
        actual_mb = round(len(file_bytes) / (1024 * 1024), 2)
        raise DocumentParsingError(
            f"File size ({actual_mb} MB) exceeds the maximum allowed limit of {max_mb} MB."
        )

    _, ext = os.path.splitext(filename.lower())
    if ext == ".pdf":
        extracted_text = extract_text_from_pdf(file_bytes)
    elif ext == ".docx":
        extracted_text = extract_text_from_docx(file_bytes)
    else:
        raise DocumentParsingError(
            f"Unsupported file format '{ext}'. Only PDF (.pdf) and DOCX (.docx) documents are accepted."
        )

    words = extracted_text.split()
    return {
        "filename": filename,
        "format": ext.lstrip("."),
        "file_size_bytes": len(file_bytes),
        "char_count": len(extracted_text),
        "word_count": len(words),
        "extracted_text": extracted_text,
    }
