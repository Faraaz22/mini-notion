export function initAuthHeader(apiClient: any) {
	if (typeof window === "undefined") return;
	const token = localStorage.getItem("token");
	if (token && apiClient?.defaults) {
		apiClient.defaults.headers.common["Authorization"] = `Bearer ${token}`;
	}
}

export const noop = () => {};
