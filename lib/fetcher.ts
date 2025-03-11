/**
 * Simple fetcher function for use with SWR
 */
const fetcher = (url: string) => fetch(url).then((res) => {
  if (!res.ok) {
    throw new Error(`An error occurred while fetching: ${res.status}`);
  }
  return res.json();
});

export default fetcher;
