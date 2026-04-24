"use client";

type DisclaimerModalProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export function DisclaimerModal({
  checked,
  onCheckedChange
}: DisclaimerModalProps) {
  return (
    <div className="rounded-[28px] border border-[#b8955a]/20 bg-[#16112a]/70 p-6">
      <p className="text-xs uppercase tracking-[0.3em] text-[#b8955a]">使用说明</p>
      <h2 className="mt-3 text-2xl text-[#f5f0e8]">心理探索，不是命运预测</h2>
      <p className="mt-4 text-sm leading-7 text-[#c8bfa8]">
        ARCANA 的内容用于自我观察、情绪整理和行动反思，不提供医疗、法律、投资或人生决定的确定性结论。
      </p>
      <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm text-[#ede6d3]">
        <input
          checked={checked}
          className="mt-1"
          onChange={(event) => onCheckedChange(event.target.checked)}
          type="checkbox"
        />
        <span>我已知晓这是娱乐与心理探索工具，并愿意以开放而理性的方式使用它。</span>
      </label>
    </div>
  );
}
