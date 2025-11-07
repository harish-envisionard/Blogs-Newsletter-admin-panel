import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { BlogProvider } from '@/contexts/BlogContext'

createRoot(document.getElementById("root")!).render(
	<BlogProvider>
		<App />
	</BlogProvider>
);
