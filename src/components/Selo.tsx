export default function Selo({ info }: { info?: { rotulo: string; classe: string } }) {
  if (!info) return null;
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${info.classe}`}>{info.rotulo}</span>;
}
