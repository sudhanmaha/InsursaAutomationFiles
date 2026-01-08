import React, { useState } from 'react';
import { 
  FileCode, Folder, FolderOpen, Search, Plus, MoreVertical, 
  Save, Play, ChevronRight, ChevronDown, X, Settings, FileJson, XCircle 
} from 'lucide-react';

/* --- MOCK FILE SYSTEM --- */
const initialFileSystem = [
  {
    id: 'folder-1',
    name: 'tests',
    type: 'folder',
    isOpen: true,
    children: [
      { id: 'file-1', name: 'login.spec.js', type: 'file', language: 'javascript', content: "describe('Login Scenarios', () => {\n  it('should login successfully', () => {\n    // Enter credentials\n    cy.visit('/login');\n    cy.get('#username').type('admin');\n    cy.get('#password').type('password123');\n    cy.get('#submit').click();\n    \n    // Verify dashboard\n    cy.url().should('include', '/dashboard');\n  });\n});" },
      { id: 'file-2', name: 'checkout.spec.js', type: 'file', language: 'javascript', content: "// Checkout flow test\nconst cart = [];\n\nfunction addToCart(item) {\n  cart.push(item);\n}" },
    ]
  },
  {
    id: 'folder-2',
    name: 'config',
    type: 'folder',
    isOpen: false,
    children: [
      { id: 'file-3', name: 'env.json', type: 'file', language: 'json', content: "{\n  \"baseUrl\": \"https://api.insursa.com\",\n  \"timeout\": 5000,\n  \"retries\": 3\n}" },
      { id: 'file-4', name: 'global_vars.json', type: 'file', language: 'json', content: "{\n  \"theme\": \"dark\",\n  \"user_role\": \"admin\"\n}" }
    ]
  }
];

export default function ScriptEditor() {
  const [fileSystem, setFileSystem] = useState(initialFileSystem);
  const [activeFile, setActiveFile] = useState(null);
  const [fileContent, setFileContent] = useState("");

  // Toggle Folder Open/Close
  const toggleFolder = (folderId) => {
    setFileSystem(fileSystem.map(folder => 
      folder.id === folderId ? { ...folder, isOpen: !folder.isOpen } : folder
    ));
  };

  // Open File
  const handleFileClick = (file) => {
    setActiveFile(file);
    setFileContent(file.content);
  };

  // Handle Text Edit
  const handleContentChange = (e) => {
    setFileContent(e.target.value);
  };

  // Simple Line Number Generator
  const lineNumbers = fileContent.split('\n').map((_, i) => i + 1);

  return (
    <div className="flex h-screen bg-[#1e1e1e] text-slate-300 font-sans overflow-hidden animate-fade-in">
      
      {/* 1. SIDEBAR EXPLORER */}
      <div className="w-64 bg-[#252526] border-r border-[#333] flex flex-col">
        {/* Sidebar Header */}
        <div className="h-12 flex items-center justify-between px-4 text-xs font-bold uppercase tracking-wider text-slate-500">
          <span>Explorer</span>
          <MoreVertical size={16} className="cursor-pointer hover:text-white"/>
        </div>

        {/* Project Name */}
        <div className="px-2 py-1 mb-2">
           <div className="flex items-center gap-1 bg-[#37373d] px-2 py-1 rounded text-white text-xs font-bold cursor-pointer">
              <ChevronDown size={14}/> <span>INSURSA_AUTO_V2</span>
           </div>
        </div>

        {/* File Tree */}
        <div className="flex-1 overflow-y-auto">
          {fileSystem.map(folder => (
            <div key={folder.id}>
              {/* Folder Item */}
              <div 
                onClick={() => toggleFolder(folder.id)}
                className="flex items-center gap-1 px-3 py-1 cursor-pointer hover:bg-[#2a2d2e] text-slate-300 text-sm select-none"
              >
                {folder.isOpen ? <ChevronDown size={14}/> : <ChevronRight size={14}/>}
                {folder.isOpen ? <FolderOpen size={16} className="text-indigo-400"/> : <Folder size={16} className="text-indigo-400"/>}
                <span className="font-semibold">{folder.name}</span>
              </div>

              {/* Children Files */}
              {folder.isOpen && folder.children.map(file => (
                <div 
                  key={file.id} 
                  onClick={() => handleFileClick(file)}
                  className={`flex items-center gap-2 pl-8 pr-2 py-1 cursor-pointer text-sm transition-colors ${activeFile?.id === file.id ? 'bg-[#37373d] text-white' : 'hover:bg-[#2a2d2e] text-slate-400'}`}
                >
                  {file.language === 'json' ? <FileJson size={14} className="text-yellow-400"/> : <FileCode size={14} className="text-blue-400"/>}
                  <span>{file.name}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 2. MAIN EDITOR AREA */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#1e1e1e]">
        
        {activeFile ? (
          <>
            {/* Editor Tabs */}
            <div className="h-9 flex bg-[#252526] border-b border-[#1e1e1e] overflow-x-auto">
              <div className="flex items-center gap-2 px-3 bg-[#1e1e1e] border-t-2 border-indigo-500 text-white text-xs min-w-[120px] justify-between cursor-pointer">
                <div className="flex items-center gap-2">
                   {activeFile.language === 'json' ? <FileJson size={14} className="text-yellow-400"/> : <FileCode size={14} className="text-blue-400"/>}
                   {activeFile.name}
                </div>
                <X size={14} className="hover:bg-slate-700 rounded p-0.5"/>
              </div>
            </div>

            {/* Editor Toolbar (Breadcrumbs + Actions) */}
            <div className="h-10 flex items-center justify-between px-4 border-b border-[#333]">
               <div className="text-xs text-slate-500 flex items-center gap-2">
                  <span>src</span> <ChevronRight size={12}/> 
                  <span>tests</span> <ChevronRight size={12}/> 
                  <span className="text-slate-300">{activeFile.name}</span>
               </div>
               <div className="flex items-center gap-2">
                  <button className="flex items-center gap-2 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-bold transition">
                     <Save size={14}/> Save
                  </button>
                  <button className="flex items-center gap-2 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold transition">
                     <Play size={14}/> Run
                  </button>
               </div>
            </div>

            {/* Code Editing Area */}
            <div className="flex-1 flex overflow-hidden relative">
              
              {/* Line Numbers */}
              <div className="w-12 bg-[#1e1e1e] text-slate-600 text-right pr-3 pt-4 text-xs font-mono select-none leading-6 border-r border-[#333]">
                {lineNumbers.map(n => <div key={n}>{n}</div>)}
              </div>

              {/* Text Area (Simulating Code Editor) */}
              <textarea
                value={fileContent}
                onChange={handleContentChange}
                spellCheck="false"
                className="flex-1 bg-[#1e1e1e] text-slate-300 p-4 font-mono text-xs leading-6 outline-none resize-none whitespace-pre"
              />
            </div>
          </>
        ) : (
          /* Empty State */
          <div className="flex-1 flex flex-col items-center justify-center text-slate-600">
             <FileCode size={64} className="mb-4 opacity-20"/>
             <p className="text-sm">Select a file from the explorer to start editing</p>
             <div className="flex gap-4 mt-6">
                <div className="text-xs text-center">
                   <p className="mb-1 font-bold text-slate-500">Find File</p>
                   <code className="bg-[#2d2d2d] px-2 py-1 rounded">Ctrl + P</code>
                </div>
                <div className="text-xs text-center">
                   <p className="mb-1 font-bold text-slate-500">Run Test</p>
                   <code className="bg-[#2d2d2d] px-2 py-1 rounded">F5</code>
                </div>
             </div>
          </div>
        )}

        {/* Status Bar */}
        <div className="h-6 bg-[#007acc] text-white flex items-center justify-between px-3 text-[10px]">
           <div className="flex items-center gap-3">
              <div className="flex items-center gap-1"><XCircle size={10}/> 0 Errors</div>
              <div className="flex items-center gap-1"><Settings size={10}/> Master</div>
           </div>
           <div className="flex items-center gap-4">
              <span>Ln {lineNumbers.length}, Col 1</span>
              <span>UTF-8</span>
              <span>{activeFile ? activeFile.language.toUpperCase() : 'TXT'}</span>
           </div>
        </div>

      </div>
    </div>
  );
}