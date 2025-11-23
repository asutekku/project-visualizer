# Project Visualizer

A powerful visualization tool for JavaScript and TypeScript projects that creates interactive dependency graphs using sigma.js. Analyze your codebase structure, identify circular dependencies, track import usage, and understand your project's architecture at a glance.

![Project Visualizer](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Sigma.js](https://img.shields.io/badge/Sigma.js-FF6B6B?style=for-the-badge)

## ✨ Features

### 🎨 Visual Analysis
- **Interactive Graph Visualization** - Explore your codebase with an intuitive, zoomable graph
- **Smart Node Sizing** - Node size reflects file complexity, lines of code, and hub importance
- **Color-Coded File Types** - Instantly identify TypeScript, JavaScript, tests, configs, and more
- **Next.js Optimized** - Special coloring for Next.js files (pages, layouts, API routes, middleware)

### 🔍 Dependency Tracking
- **Import/Export Analysis** - Track all import relationships across your project
- **Circular Dependency Detection** - Automatically identify and highlight circular dependencies
- **Import Usage Tracking** - See how many times imported identifiers are actually used
- **External Dependencies** - Visualize connections to npm packages
- **Barrel Export Support** - Correctly handles re-export patterns (`export { X } from './X'`)

### 🎯 Advanced Features
- **Path Alias Resolution** - Supports `tsconfig.json`/`jsconfig.json` path mappings (`@/*`, etc.)
- **Orphan Detection** - Find files with no connections (excludes Next.js entry points)
- **Build Directory Filtering** - Optionally ignore `dist`, `build`, `.next`, etc.
- **File Type Differentiation** - Distinguishes `.ts` vs `.tsx`, `.js` vs `.jsx`
- **Search Functionality** - Quickly find files in large projects

### 🎨 Color Schemes

#### Default Scheme
- **TypeScript (.ts)** - Blue `#2196f3`
- **TypeScript React (.tsx)** - Darker Blue `#1976d2`
- **JavaScript (.js)** - Cyan `#00bcd4`
- **JavaScript React (.jsx)** - Darker Cyan `#0097a7`
- **Type Definitions** - Indigo `#3f51b5`
- **Styles** - Purple `#9c27b0`
- **Tests** - Orange `#ff9800`
- **External Dependencies** - Red `#f44336`

#### Next.js Scheme
Special colors for Next.js files:
- **Page Components** - Green `#10b981`
- **Layouts** - Purple `#8b5cf6`
- **API Routes** - Blue `#3b82f6`
- **Middleware** - Pink `#ec4899`
- **Error Boundaries** - Red `#ef4444`
- Plus all standard file types with Next.js-optimized colors

## 🚀 Installation

```bash
# Using pnpm (recommended)
pnpm install
pnpm build

# Using npm
npm install
npm build

# Using yarn
yarn install
yarn build
```

## 📖 Usage

### Basic Usage

```bash
# Analyze a project
pnpm run visualize <project-path>

# Example
pnpm run visualize ./my-nextjs-app

# Show help
pnpm run visualize --help
```

### With Options

```bash
# Ignore build directories
pnpm run visualize <project-path> --ignore-builds

# Use Next.js color scheme
pnpm run visualize <project-path> --color-scheme nextjs

# Custom output file
pnpm run visualize <project-path> --output my-viz.html

# Disable framework detection
pnpm run visualize <project-path> --no-framework-detection

# Adjust density threshold for clustering
pnpm run visualize <project-path> --density-threshold 20

# Combine options
pnpm run visualize <project-path> --ignore-builds --color-scheme nextjs --density-threshold 10
```

### CLI Options

#### General Options
| Option | Description | Values |
|--------|-------------|--------|
| `--ignore-builds` | Ignore common build directories | Flag (no value) |
| `--color-scheme <scheme>` | Choose color scheme | `default`, `nextjs` |
| `--output <file>` | Output file name | Any filename (default: `project-visualization.html`) |
| `--help`, `-h` | Show help message | Flag (no value) |

#### Smart Clustering Options
| Option | Description | Default |
|--------|-------------|---------|
| `--no-framework-detection` | Disable framework-specific clustering | Enabled |
| `--no-density-clustering` | Disable density-based clustering | Enabled |
| `--enable-module-detection` | Enable module-based clustering (experimental) | Disabled |
| `--enable-architectural-layers` | Enable architectural layer detection (experimental) | Disabled |
| `--density-threshold <number>` | Files per folder before subdivision | 15 |

### Build Directories Ignored (with `--ignore-builds`)

- `dist`, `build`
- `.next`, `out`, `.nuxt`, `.output`
- `.vercel`, `.netlify`
- `coverage`, `.cache`, `.turbo`
- `.parcel-cache`, `.vite`, `.rollup.cache`, `.webpack`

## 🎮 Interactive Controls

### Navigation
- **Mouse Wheel** - Zoom in/out
- **Click + Drag** - Pan around the graph
- **Drag Node** - Reposition individual nodes

### Buttons
- **Reset View** - Return to default camera position
- **📖 Legend** - Show/hide color legend
- **⚠️ Circular Deps Panel** - View all circular dependencies
- **🔴 Highlight Circular Deps** - Highlight files involved in circular dependencies
- **🧪 Hide/Show Tests** - Toggle test file visibility
- **📦 Hide/Show External Deps** - Toggle external dependency nodes
- **🏝️ Highlight Orphans** - Highlight files with no connections
- **📋 External Deps List** - View all external dependencies and their usage

### Color Scheme Dropdown
Switch between Default and Next.js color schemes on the fly

### File Details Panel
Click any node to see:
- File size and line count
- Number of imports and files that import it
- Import usage statistics (how many times each import is used)
- File cluster/directory

### Search
Use the search box to filter files by name

## 🔧 Configuration

### Configuration File

Create a `visualizer.config.js` file in your project root to set default options:

```javascript
export default {
  colorScheme: 'nextjs',
  ignoreBuildDirs: true,
  clustering: {
    enableFrameworkDetection: true,
    enableDensityClustering: true,
    enableModuleDetection: false,
    enableArchitecturalLayers: false,
    densityThreshold: 15,
    clusteringPriority: ['framework', 'density', 'directory']
  },
  outputFile: 'project-visualization.html'
};
```

CLI arguments will override config file settings. See [`visualizer.config.example.js`](visualizer.config.example.js) for a complete example with documentation.

### Smart Clustering

The visualizer uses intelligent clustering strategies to organize your files:

#### Framework Detection (Enabled by default)
Automatically detects your framework and groups files accordingly:
- **Next.js**: Groups by App Router structure (pages, layouts, API routes), Pages Router, middleware
- **React**: Groups by components, hooks, contexts, utils, services
- **Vue**: Groups by pages, layouts, components, composables, store
- **Angular**: Groups by modules, components, services
- **Generic**: Falls back to directory-based clustering

#### Density Clustering (Enabled by default)
Subdivides folders with many files into semantic groups:
- Test files → `folder/tests`
- Type definitions → `folder/types`
- Styles → `folder/styles`
- Components (capitalized files) → `folder/components`
- Hooks (files starting with `use`) → `folder/hooks`
- Utils/helpers → `folder/utils`
- Services/API → `folder/services`

The `densityThreshold` setting (default: 15) controls when subdivision occurs.

#### Module Detection (Experimental)
Groups files by logical modules based on import patterns.

#### Architectural Layers (Experimental)
Detects and groups files by architectural layers (presentation, business logic, data).

### Path Aliases

The tool automatically reads `tsconfig.json` or `jsconfig.json` to resolve path aliases:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@components/*": ["src/components/*"]
    }
  }
}
```

Imports like `import { Button } from "@/components/ui/button"` will be correctly resolved.

### Next.js Special Files

Automatically detected and colored:
- **App Router**: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `route.ts`, `middleware.ts`
- **Pages Router**: `_app.tsx`, `_document.tsx`, `_error.tsx`, `404.tsx`, `500.tsx`
- **API Routes**: Files in `pages/api/` directory
- **Metadata**: `opengraph-image.tsx`, `sitemap.ts`, `robots.ts`, etc.

## 📊 Understanding the Visualization

### Node Size
Larger nodes indicate:
- More lines of code
- More imports/exports (hub files)
- Higher file complexity

### Edge Colors (on hover)
- **Green** - Outgoing imports (what this file imports)
- **Blue** - Incoming imports (what imports this file)
- **Red** - Circular dependency

### Edge Thickness
Thicker edges indicate:
- More import statements
- Higher usage count of imported identifiers

## 📝 Output

The tool generates a standalone HTML file: `project-visualization.html`

This file contains:
- Complete visualization with all interactions
- Embedded sigma.js and graphology libraries
- All project data
- No external dependencies required to view

Simply open the HTML file in any modern web browser!

## 🎯 Use Cases

### Code Review
- Identify tightly coupled modules
- Find circular dependencies
- Spot orphaned files
- Understand import patterns

### Refactoring
- Visualize impact of changes
- Identify candidates for extraction
- Find unused imports
- Optimize dependency structure

### Onboarding
- Help new developers understand codebase structure
- Visualize module relationships
- Identify key files and hubs
- Understand architectural patterns

### Architecture Analysis
- Validate layered architecture
- Identify architectural violations
- Analyze module boundaries
- Track external dependencies

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - feel free to use this tool in your projects!

## 🙏 Acknowledgments

- [Sigma.js](https://www.sigmajs.org/) - Graph visualization library
- [Graphology](https://graphology.github.io/) - Graph data structure
- [ForceAtlas2](https://github.com/graphology/graphology-layout-forceatlas2) - Graph layout algorithm

## 🐛 Known Limitations

- Only analyzes `.js`, `.jsx`, `.ts`, `.tsx` files
- Dynamic imports with variables are not fully tracked
- Requires valid `tsconfig.json`/`jsconfig.json` for path alias resolution
- Large projects (>1000 files) may take longer to analyze

## 💡 Tips

1. **Create a config file** (`visualizer.config.js`) to set project-specific defaults
2. **Use `--ignore-builds`** for faster analysis on projects with build artifacts
3. **Use Next.js color scheme** for Next.js projects to highlight framework files
4. **Adjust density threshold** (`--density-threshold`) for better clustering in large folders
5. **Disable framework detection** (`--no-framework-detection`) for generic directory-based clustering
6. **Click nodes** to see detailed import usage statistics
7. **Use search** to quickly locate specific files in large projects
8. **Highlight orphans** to find potentially unused files
9. **Check circular dependencies** to improve code quality

## 📞 Support

If you encounter any issues or have questions, please open an issue on GitHub.
