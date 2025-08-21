export default function NewLeadsCardData({ label, number, bgColor = "" }) {

  return (
    <div style={{background : bgColor}} className="border bg-white p-6 text-center rounded-lg shadow-sm">
      <div className="text-gray-500 text-sm font-medium leading-tight">
        {label} Leads
      </div>
      <div className="text-black text-2xl font-bold mt-2">{number}</div>
    </div>
  );
}
