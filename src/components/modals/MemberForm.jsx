import { useState } from "react";
import { ROLES } from "../../constants";
import { Btn, Inp, Sel, Fld, Mdl } from "../ui";

const MemberForm = ({ onSave, onClose }) => {
  const [form, setForm] = useState({ name: "", jobTitle: "", role: ROLES.MEMBER });

  return (
    <Mdl title="Add Member" onClose={onClose}>
      <Fld label="Full Name *">
        <Inp value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Taylor Smith" />
      </Fld>
      <Fld label="Job Title">
        <Inp value={form.jobTitle} onChange={e => setForm(p => ({ ...p, jobTitle: e.target.value }))} placeholder="Frontend Developer" />
      </Fld>
      <Fld label="Role">
        <Sel value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
          {Object.values(ROLES).map(r => <option key={r}>{r}</option>)}
        </Sel>
      </Fld>
      <div style={{ display: "flex", gap: 9, justifyContent: "flex-end" }}>
        <Btn ch="Cancel" v="secondary" onClick={onClose} />
        <Btn ch="Add Member" onClick={() => { if (!form.name.trim()) return; onSave(form); }} />
      </div>
    </Mdl>
  );
};

export default MemberForm;
