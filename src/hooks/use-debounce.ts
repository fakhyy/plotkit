import { useEffect, useState } from "react";

/**
 * Returns `value`, but only updates after it has stopped changing for
 * `delay` milliseconds. Useful for search inputs, autosave, etc.
 *
 * @example
 * const [query, setQuery] = useState("");
 * const debouncedQuery = useDebounce(query, 300);
 * // fetch with `debouncedQuery`, not `query`
 */
export function useDebounce<T>(value: T, delay = 500): T {
	const [debouncedValue, setDebouncedValue] = useState<T>(value);

	useEffect(() => {
		const timeout = setTimeout(() => setDebouncedValue(value), delay);
		// A new value (or delay) restarts the timer.
		return () => clearTimeout(timeout);
	}, [value, delay]);

	return debouncedValue;
}
