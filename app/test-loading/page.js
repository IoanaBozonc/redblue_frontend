export default async function TestLoadingPage() {
  await new Promise((resolve) => setTimeout(resolve, 3000));
  return <div className="p-10 text-white">Gata încărcarea!</div>;
}