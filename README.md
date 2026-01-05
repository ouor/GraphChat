# GraphChat

**GraphChat** is an infinite canvas-based LLM workspace application built with Electron and Vue 3. It reimagines the chat interface by visualizing conversations as a node-based graph, allowing users to branch out topics, manage multiple contexts, and explore ideas non-linearly.

## 🚀 Key Features

*   **Infinite Canvas**: Navigate a boundless workspace to organize your thoughts and conversations visually using [Vue Flow](https://vueflow.dev/).
*   **Node-Based Conversation**: Every interaction is a node. Branch off from any point in the conversation to explore alternative paths.
*   **Multi-Topic Support**: Create multiple "Root Nodes" (System Prompts) within a single project to handle various topics simultaneously.
*   **Rich Text Chat**: AI responses are rendered in Markdown, supporting code blocks, lists, and formatting.
*   **Local Persistence**: Your data stays with you. All projects and conversations are stored locally using SQLite.
*   **OpenAI Integration**: Seamlessly connects with OpenAI Models (GPT-4, GPT-3.5) with real-time streaming responses.
*   **Project Management**: Create and switch between multiple independent workspaces.

## 🛠️ Tech Stack

*   **Electron**: Cross-platform desktop application runtime.
*   **Vue 3**: Progressive JavaScript framework for the user interface.
*   **TypeScript**: Type-safe code for better maintainability.
*   **Vite**: Next-generation frontend tooling.
*   **Pinia**: Intuitive state management for Vue.
*   **Vue Flow**: Powerful library for node-based graphs.
*   **Tailwind CSS**: Utility-first CSS framework for styling.
*   **SQLite (better-sqlite3)**: High-performance local database.

## 📦 Getting Started

### Prerequisites

*   Node.js (v18 or higher recommended)
*   npm or yarn

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/ouor/GraphChat.git
    cd GraphChat
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Setup Environment (Optional)**
    *   You can create a `.env` file in the root directory, but it's recommended to use the **in-app settings** to save your API key securely in the local database.

### Running the App

Start the development server:

```bash
npm run dev
```

### Building for Production

To build the application for your OS (Windows/macOS/Linux):

```bash
npm run build
```

## 📖 Usage Guide

1.  **Set API Key**: Click the **Settings** icon in the sidebar and enter your OpenAI API Key.
2.  **Start a Topic**: A default "System" node is created. You can also right-click anywhere on the canvas to create a **"New Root Node"** with a custom system prompt (e.g., "You are a coding expert").
3.  **Chat & Branch**: Click on a node to select it, then type your message in the chat panel on the right. A new child node will be created, branching off from the selected node.
4.  **Manage Nodes**:
    *   **Right-click a node** to delete it (and its children).
    *   **Drag nodes** to reorganize your layout.
    *   **Auto-focus**: Selecting a node automatically centers the view on it.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
