import React, { useState } from 'react';
import { Plus, Image as ImageIcon, Settings2, Trash2 } from 'lucide-react';
// import './vanity.css';

// Mock list of operations we will support
const AVAILABLE_OPERATIONS = [
  { id: 'grayscale', name: 'Grayscale' },
  { id: 'gaussian_blur', name: 'Gaussian Blur' },
  { id: 'canny', name: 'Canny Edge Detection' },
  { id: 'dilate', name: 'Dilation' },
];

export default function App() {
  // --- STATE ---
  const [originalImage, setOriginalImage] = useState(null);
  const [processedImage, setProcessedImage] = useState(null);
  const [sliderPos, setSliderPos] = useState(50); // 0 to 100
  
  // Pipeline state: Always starts with the Input step
  const [steps, setSteps] = useState([
    { id: 'input', name: 'Input Image', type: 'input' }
  ]);
  const [showOpMenu, setShowOpMenu] = useState(false);

  // --- HANDLERS ---
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setOriginalImage(imageUrl);
      // For now, processed image is the same as original until we connect the backend
      setProcessedImage(imageUrl); 
    }
  };

  const addStep = (operation) => {
    setSteps([...steps, { ...operation, uniqueId: Date.now() }]);
    setShowOpMenu(false);
  };

  const removeStep = (uniqueId) => {
    setSteps(steps.filter(step => step.uniqueId !== uniqueId));
  };

  // --- RENDER ---
  return (
    <div className="flex h-screen w-screen bg-gray-950 text-gray-100 font-sans overflow-hidden">
      
      {/* ================= LEFT HALF: IMAGE VIEWER ================= */}
      <div className="w-1/2 h-full border-r border-gray-800 flex flex-col p-6 bg-gray-900">
        {/* <h2 className="text-xl font-semibold mb-4 text-gray-300">Preview</h2> */}
        
        <div className="relative flex-1 rounded-xl border border-gray-700 bg-gray-950 overflow-hidden flex items-center justify-center">
          {!originalImage ? (
            <div className="flex flex-col items-center text-gray-600">
              <ImageIcon size={48} className="mb-2 opacity-50" />
              <p>Upload an image in the pipeline to begin</p>
            </div>
          ) : (
            <div className="relative w-full h-full">
              {/* Processed Image (Background) */}
              <img 
                src={processedImage} 
                alt="Processed" 
                className="absolute inset-0 w-full h-full object-contain"
              />
              
              {/* Original Image (Foreground, Clipped) */}
              <img 
                src={originalImage} 
                alt="Original" 
                className="absolute inset-0 w-full h-full object-contain"
                style={{ clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)` }}
              />

              {/* Invisible Range Slider for Interaction */}
              <input 
                type="range" 
                min="0" max="100" 
                value={sliderPos} 
                onChange={(e) => setSliderPos(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
              />

              {/* Visible Slider Line */}
              <div 
                className="absolute top-0 bottom-0 w-1 bg-blue-500 z-10 pointer-events-none shadow-[0_0_10px_rgba(59,130,246,0.8)]"
                style={{ left: `calc(${sliderPos}% - 2px)` }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-blue-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                  <div className="w-3 h-1 bg-white rounded-full opacity-80"></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= RIGHT HALF: PIPELINE BUILDER ================= */}
      <div className="w-1/2 h-full p-6 border-l border-gray-800 overflow-y-auto bg-gray-950">
        {/* <h2 className="text-xl font-semibold mb-6 text-gray-300">Pipeline</h2> */}
        
        <div className="flex flex-col items-center">
          {steps.map((step, index) => (
            <React.Fragment key={step.uniqueId || step.id}>
              {/* Step Card */}
              <div className="w-full max-w-md bg-gray-800 border border-gray-700 rounded-xl p-4 shadow-lg relative group">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-900/50 text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-800">
                      {index}
                    </div>
                    <h3 className="font-medium text-gray-200">{step.name}</h3>
                  </div>
                  
                  {/* Delete Button (Don't allow deleting the input step) */}
                  {step.type !== 'input' && (
                    <button 
                      onClick={() => removeStep(step.uniqueId)}
                      className="text-gray-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>

                {/* Step Content (Settings / Inputs) */}
                <div className="pl-11 pr-2">
                  {step.type === 'input' ? (
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
                    />
                  ) : (
                    <div className="text-sm text-gray-500 flex items-center gap-2">
                      <Settings2 size={14} />
                      <span>Parameters will go here...</span>
                    </div>
                  )}
                </div>
              </div>

              {/* The "+" Button between steps or at the end */}
              <div className="h-5 w-px bg-gray-700 my-1 relative flex items-center justify-center">
                {index === steps.length - 1 && (
                  <div className="absolute top-full mt-2">
                    {!showOpMenu ? (
                      <button 
                        onClick={() => setShowOpMenu(true)}
                        className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-110"
                      >
                        <Plus size={24} />
                      </button>
                    ) : (
                      <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-xl p-2 w-64 z-10 relative">
                        <div className="text-xs text-gray-400 mb-2 px-2 uppercase tracking-wider">Add Operation</div>
                        {AVAILABLE_OPERATIONS.map(op => (
                          <button
                            key={op.id}
                            onClick={() => addStep(op)}
                            className="w-full text-left px-3 py-2 rounded hover:bg-gray-700 text-gray-200 text-sm transition-colors"
                          >
                            {op.name}
                          </button>
                        ))}
                        <button 
                          onClick={() => setShowOpMenu(false)}
                          className="w-full text-center mt-2 pt-2 border-t border-gray-700 text-gray-500 hover:text-gray-300 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </React.Fragment>
          ))}
          
          {/* Spacer for the bottom menu */}
          <div className="h-32"></div>
        </div>
      </div>
    </div>
  );
}