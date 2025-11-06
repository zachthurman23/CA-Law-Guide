

import React, { useState, useCallback } from 'react';
import { editImage } from '../services/geminiService';
import Spinner from './Spinner';
// FIX: Imported the newly added PhotoIcon component.
import { PhotoIcon } from './IconComponents';

const ImageEditor: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<{ file: File; base64: string } | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage({ file, base64: (reader.result as string).split(',')[1] });
        setEditedImage(null); // Reset edited image on new upload
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = useCallback(async () => {
    if (!originalImage || !prompt.trim()) {
      setError('Please upload an image and enter an editing instruction.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const newImageBase64 = await editImage(prompt, originalImage.base64, originalImage.file.type);
      setEditedImage(newImageBase64);
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred during image editing.');
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, prompt]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-100 mb-2">Evidence Photo Editor</h2>
        <p className="text-gray-400">Upload a photo and use AI to make simple edits, like highlighting or redacting information.</p>
      </div>

      <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
        <label htmlFor="image-upload" className="block text-sm font-medium text-gray-400 mb-2">
          1. Upload Image
        </label>
        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md">
            <div className="space-y-1 text-center">
                <PhotoIcon className="mx-auto h-12 w-12 text-gray-500" />
                <div className="flex text-sm text-gray-400">
                    <label htmlFor="file-upload" className="relative cursor-pointer bg-gray-700 rounded-md font-medium text-blue-400 hover:text-blue-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-gray-800 focus-within:ring-blue-500 px-2">
                        <span>Upload a file</span>
                        <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
            </div>
        </div>
      </div>
      
      {originalImage && (
        <>
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                <label htmlFor="edit-prompt" className="block text-sm font-medium text-gray-400 mb-2">
                    2. Describe Your Edit
                </label>
                <input
                  id="edit-prompt"
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., 'Redact the face' or 'Circle the red car'"
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg py-2 px-4 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
            </div>
            <button
                onClick={handleEdit}
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-colors text-lg"
              >
                {isLoading ? <Spinner /> : 'Apply Edit'}
            </button>
        </>
      )}

      {error && (
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg text-center">
          <p><strong>Error:</strong> {error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {originalImage && (
          <div className="text-center">
            <h3 className="font-semibold mb-2">Original</h3>
            <img src={`data:${originalImage.file.type};base64,${originalImage.base64}`} alt="Original" className="rounded-lg shadow-lg mx-auto max-h-96" />
          </div>
        )}
        {editedImage && (
          <div className="text-center">
            <h3 className="font-semibold mb-2">Edited</h3>
            <img src={`data:image/png;base64,${editedImage}`} alt="Edited" className="rounded-lg shadow-lg mx-auto max-h-96" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageEditor;