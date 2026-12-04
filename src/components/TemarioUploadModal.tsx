import React, { useRef, useState } from 'react';
import {
  parseTemarioText,
  SAMPLE_TEMARIO_CSV,
  saveCustomTemario,
} from '../domain/customTemario';
import { CustomQuestionItem, CustomTemario } from '../domain/types';

interface TemarioUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (temario: CustomTemario, startImmediately: boolean) => void;
}

function deriveNameFromFilename(filename: string): string {
  return filename
    .replace(/\.(csv|txt)$/i, '')
    .replace(/[_-]+/g, ' ')
    .trim();
}

export const TemarioUploadModal: React.FC<TemarioUploadModalProps> = ({
  isOpen,
  onClose,
  onCreated,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState('');
  const [fileName, setFileName] = useState('');
  const [items, setItems] = useState<CustomQuestionItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetState = () => {
    setName('');
    setFileName('');
    setItems(null);
    setError(null);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    if (!name.trim()) {
      setName(deriveNameFromFilename(file.name));
    }

    try {
      const content = await file.text();
      const result = parseTemarioText(content);
      if (!result.ok) {
        setItems(null);
        setError(result.error);
        return;
      }
      setError(null);
      setItems(result.items);
    } catch {
      setItems(null);
      setError('No se pudo leer el archivo seleccionado.');
    }
  };

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_TEMARIO_CSV], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'biologia_ejemplo.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSave = (startImmediately: boolean) => {
    if (!items || items.length === 0) return;
    const saved = saveCustomTemario({
      name: name.trim() || 'Temario personalizado',
      items,
    });
    resetState();
    onCreated(saved, startImmediately);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Subir temario"
    >
      <div className="upload-modal">
        <div className="upload-modal-header">
          <div>
            <div className="upload-eyebrow">MODO DOCENTE // SIN REGISTRO</div>
            <h2 className="upload-title">SUBIR TEMARIO (.TXT / .CSV)</h2>
          </div>
          <button
            type="button"
            className="upload-close-btn"
            onClick={handleClose}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <label className="upload-field">
          <span className="upload-label">NOMBRE DEL TEMARIO</span>
          <input
            type="text"
            className="upload-input"
            placeholder="Ej. Biología 1º ESO"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
          />
        </label>

        <div className="upload-format-box">
          <div className="upload-format-head">
            <span>FORMATO DEL ARCHIVO (SEPARADO POR ; , O TAB)</span>
            <button
              type="button"
              className="upload-sample-btn"
              onClick={handleDownloadSample}
            >
              Descargar ejemplo (.csv)
            </button>
          </div>
          <code>pregunta;correcta;opción2;opción3;opción4;categoría</code>
          <code>pregunta;correcta;categoría  (mín. 4 respuestas distintas)</code>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.csv,text/plain,text/csv"
          className="upload-file-hidden"
          onChange={handleFileChange}
          data-testid="temario-file-input"
        />

        <button
          type="button"
          className="upload-drop-btn"
          onClick={() => fileInputRef.current?.click()}
        >
          {fileName ? `Archivo: ${fileName} (cambiar)` : 'Elegir archivo .TXT o .CSV'}
        </button>

        {error && (
          <div className="upload-error" role="alert">
            {error}
          </div>
        )}

        {items && (
          <div className="upload-preview">
            <div className="upload-preview-ok">
              ✓ {items.length} preguntas listas para jugar
            </div>
            <ul className="upload-preview-list">
              {items.slice(0, 3).map((item, idx) => (
                <li key={`${item.prompt}-${idx}`}>
                  <strong>{item.prompt}</strong> → {item.correct}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="upload-actions">
          <button
            type="button"
            className="start-fight-btn"
            disabled={!items}
            onClick={() => handleSave(true)}
            data-testid="save-and-play-btn"
          >
            GUARDAR Y JUGAR
          </button>
          <div className="upload-secondary-actions">
            <button
              type="button"
              className="upload-secondary-btn"
              disabled={!items}
              onClick={() => handleSave(false)}
            >
              Solo guardar
            </button>
            <button
              type="button"
              className="upload-secondary-btn"
              onClick={handleClose}
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
