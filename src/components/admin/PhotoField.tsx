import { Field } from '@components/form/Field';
import FileBrowser from '@components/form/fields/editor/FileBrowser';
import React from 'react';

export interface FileApis {
  browserApi: string;
  deleteApi: string;
  uploadApi: string;
  folderCreateApi: string;
}

/** A photo from the media library, saved as its address. */
export default function PhotoField({ name, value, apis }: { name: string; value: string; apis: FileApis }) {
  const [url, setUrl] = React.useState(value);
  const [browsing, setBrowsing] = React.useState(false);
  return (
    <div>
      {url && <img src={url} alt="" className="mb-4" style={{ maxWidth: '100%', maxHeight: '20rem' }} />}
      <div className="flex gap-6">
        <button type="button" className="text-interactive" onClick={() => setBrowsing(true)}>
          {url ? 'Choose another photo' : 'Choose a photo'}
        </button>
        {url && (
          <button type="button" className="text-critical" onClick={() => setUrl('')}>
            Remove
          </button>
        )}
      </div>
      <Field type="hidden" name={name} value={url} />
      {browsing && (
        <FileBrowser
          onInsert={(chosen: string) => {
            setUrl(chosen);
            setBrowsing(false);
          }}
          isMultiple={false}
          setFileBrowser={setBrowsing}
          {...apis}
        />
      )}
    </div>
  );
}
