import type { StudentResult } from "@/types";

export default function MarksCard({
  r,
  mobileTail,
}: {
  r: StudentResult;
  mobileTail: string;
}) {
  const total = r.subjects.reduce((a, s) => a + s.marks, 0);
  const max = r.subjects.reduce((a, s) => a + s.max, 0);
  const pct = ((total / max) * 100).toFixed(2);
  const cls =
    +pct >= 85
      ? "Distinction"
      : +pct >= 60
      ? "First Class"
      : +pct >= 50
      ? "Second Class"
      : "Pass";

  return (
    <div className="card-wrap">
      <div className="mcard">
        <div className="mc-head">
          <div className="seal">ಕ</div>
          <div>
            <div className="t1 font-display">Department of Pre-University Education</div>
            <div className="t2">Government of Karnataka · II PUC Examination 2026</div>
            <div className="kn font-kn">ತಾತ್ಕಾಲಿಕ ಅಂಕಪಟ್ಟಿ · Provisional Marks Card</div>
          </div>
          <div className="mc-stamp font-display">PASS</div>
        </div>

        <div className="mc-id">
          <div className="full">
            <div className="lab">Candidate</div>
            <div className="val">
              {r.name}{" "}
              {r.nameKn && (
                <span className="kn font-kn">/ {r.nameKn}</span>
              )}
            </div>
          </div>
          <div>
            <div className="lab">Register No.</div>
            <div className="val">{r.regNo}</div>
          </div>
          <div>
            <div className="lab">Combination</div>
            <div className="val">{r.stream}</div>
          </div>
          <div className="full">
            <div className="lab">College</div>
            <div className="val">{r.college}</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Subject</th>
              <th className="num">Max</th>
              <th className="num">Marks</th>
              <th className="num">Result</th>
            </tr>
          </thead>
          <tbody>
            {r.subjects.map((s, i) => (
              <tr key={i}>
                <td className="sub font-kn">{s.name}</td>
                <td className="num">{s.max}</td>
                <td className="num">{s.marks}</td>
                <td className="num">
                  <span className="p">PASS</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mc-total">
          <div>
            <div className="tl">Total</div>
            <div className="tot font-display">
              {total}
              <small> / {max}</small>
            </div>
          </div>
          <div className="pct">
            <b className="font-display">{pct}%</b>
            <span>{cls.toUpperCase()}</span>
          </div>
        </div>

        <div className="mc-foot">
          Provisional statement for personal reference. The original marks card issued by
          the college is the valid document. Verified via OTP to +91 ••••{mobileTail}.
        </div>
      </div>
    </div>
  );
}
