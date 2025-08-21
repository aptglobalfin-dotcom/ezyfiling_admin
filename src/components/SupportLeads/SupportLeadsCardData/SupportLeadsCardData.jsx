export default function SupportLeadsCardData({ label, number, bgColor = "" }) {
    const words = label.split(' ');
    const mainText = words.slice(0, -1).join(' '); 
    const lastWord = words[words.length - 1];

    return (
        <div style={{background : bgColor}} className="border text-nowrap text-center bg-white p-3 w-[200px] rounded-lg ">
            <div className="text-gray-500 flex items-center gap-1 justify-center text-nowrap text-sm font-medium leading-tight">
                {mainText}
                {lastWord === 'Leads' && <div>{lastWord}</div>}
            </div>
            <div className="text-black text-2xl font-bold mt-2">{number}</div>
        </div>
    );
}
