const nodeApiBase = import.meta.env.VITE_NODE_API_URL || (
	import.meta.env.DEV
		? "https://probable-happiness-694rqv5wwx4j24gpr-5000.app.github.dev"
		: "https://smart-farming-node.onrender.com"
);
const pythonApiBase = import.meta.env.VITE_PYTHON_API_URL || (
	import.meta.env.DEV
		? "https://probable-happiness-694rqv5wwx4j24gpr-8001.app.github.dev"
		: "https://smart-farming-python.onrender.com"
);

export { nodeApiBase, pythonApiBase };
