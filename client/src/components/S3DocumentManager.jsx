import React, { useState } from 'react';
import { HardDrive, UploadCloud, FileText, CheckCircle2, Download, ExternalLink } from 'lucide-react';
import { generatePresignedUrl, uploadToPresignedUrl } from '../services/api';

export default function S3DocumentManager({ s3Documents, onRefresh, s3Bucket, dataSource }) {
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setUploadStatus(null);
    }
  };

  const handlePresignedUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    setUploadStatus('Requesting S3 Presigned URL from Node.js backend...');

    try {
      // Step 1: Call Express API to get AWS S3 Presigned URL
      const presignedRes = await generatePresignedUrl(selectedFile.name, selectedFile.type || 'application/pdf');
      setUploadStatus(`Presigned URL generated! Uploading file directly to ${presignedRes.source}...`);

      // Step 2: Upload directly to S3 (or mock endpoint if local)
      await uploadToPresignedUrl(presignedRes.uploadUrl, selectedFile);

      setUploadStatus(`Upload completed successfully! Object key: ${presignedRes.key}`);
      setSelectedFile(null);
      onRefresh();
    } catch (err) {
      alert(`Upload failed: ${err.message}`);
      setUploadStatus(null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <HardDrive size={20} style={{ color: 'var(--accent-aws)' }} />
            AWS S3 Document & Label Vault
          </h2>
          <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Bucket: <span className="mono" style={{ color: 'var(--accent-aws)' }}>{s3Bucket || 'pluginhive-shipping-docs-bucket'}</span> | Mode: <span className="mono">{dataSource || 'AWS_S3'}</span>
          </div>
        </div>
      </div>

      <div style={{ padding: '1.5rem' }}>
        {/* Upload Box using Presigned URL */}
        <div style={{ 
          border: '2px dashed var(--border-color)', 
          borderRadius: '10px', 
          padding: '1.5rem', 
          textAlign: 'center',
          background: 'rgba(31, 41, 55, 0.3)',
          marginBottom: '2rem'
        }}>
          <UploadCloud size={36} style={{ color: 'var(--accent-aws)', marginBottom: '0.5rem' }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>AWS S3 Presigned URL Direct Uploader</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.25rem 0 1rem 0' }}>
            Upload shipping invoices or custom labels directly to Amazon S3 securely without exposing AWS secret keys to the browser.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              type="file"
              id="file-input"
              style={{ display: 'none' }}
              onChange={handleFileChange}
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
            />
            <label htmlFor="file-input" className="btn btn-secondary">
              <FileText size={16} /> {selectedFile ? selectedFile.name : 'Choose Shipping File'}
            </label>

            <button 
              className="btn btn-aws" 
              onClick={handlePresignedUpload} 
              disabled={!selectedFile || uploading}
            >
              {uploading ? 'Uploading to S3...' : 'Upload via S3 Presigned URL'}
            </button>
          </div>

          {uploadStatus && (
            <div style={{ fontSize: '0.8rem', color: 'var(--accent-aws)', marginTop: '0.75rem', fontFamily: 'var(--font-mono)' }}>
              {uploadStatus}
            </div>
          )}
        </div>

        {/* File Vault Table */}
        <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
          Vault Contents ({s3Documents.length} Documents)
        </h4>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Document Name</th>
                <th>S3 Object Key</th>
                <th>Size</th>
                <th>Last Modified</th>
                <th>Link</th>
              </tr>
            </thead>
            <tbody>
              {s3Documents.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                    No S3 documents uploaded yet.
                  </td>
                </tr>
              ) : (
                s3Documents.map((doc, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FileText size={16} style={{ color: 'var(--primary)' }} />
                      {doc.fileName}
                    </td>
                    <td className="mono" style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                      {doc.key}
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>
                      {doc.formattedSize || `${Math.round(doc.size / 1024)} KB`}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(doc.lastModified).toLocaleString()}
                    </td>
                    <td>
                      <a 
                        href={doc.url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="btn btn-secondary btn-sm"
                        style={{ textDecoration: 'none' }}
                      >
                        <ExternalLink size={12} /> View S3
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
