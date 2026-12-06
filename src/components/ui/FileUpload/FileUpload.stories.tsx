import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { FileUpload, FileUploadItem } from './FileUpload';

const meta = {
  title: 'UI/FileUpload',
  component: FileUpload,
  args: {
    onFiles: () => {},
    hint: 'PDF, PNG or MP4 up to 50 MB',
    accept: '.pdf,.png,.mp4',
    maxSize: 50 * 1024 * 1024,
  },
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=88-1533',
    },
  },
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Invalid: Story = { args: { error: 'That file is over 50 MB. Try a smaller one.' } };

export const WithList: Story = {
  render: (args) => {
    const [files, setFiles] = useState<File[]>([]);
    return (
      <div className="flex max-w-lg flex-col gap-3">
        <FileUpload {...args} multiple onFiles={(f) => setFiles([...files, ...f])} />
        <FileUploadItem
          name="rolling-drills.mp4"
          size={19_293_798}
          status="uploading"
          progress={60}
          onRemove={() => {}}
        />
        <FileUploadItem name="gameplan.pdf" size={482_000} status="complete" onRemove={() => {}} />
        <FileUploadItem
          name="sparring.mov"
          size={88_000_000}
          status="error"
          errorMessage="Upload failed · Retry"
          onRemove={() => {}}
        />
        {files.map((f) => (
          <FileUploadItem
            key={f.name}
            name={f.name}
            size={f.size}
            status="complete"
            onRemove={() => setFiles(files.filter((x) => x !== f))}
          />
        ))}
      </div>
    );
  },
};
