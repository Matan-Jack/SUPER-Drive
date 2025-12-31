import "../styles/auth.css";
import AuthCard from "../components/AuthCard";
import FormField from "../components/FormField";

export default function RegisterPage() {
  return (
    // AuthCard provides the page layout and title
    <AuthCard title="Create account" subtitle="Register to Drive system">
      <FormField label="Username">
        <input className="field-input" type="text" placeholder="Enter username" />
      </FormField>

      <FormField label="Password">
        <input className="field-input" type="password" placeholder="Enter password" />
      </FormField>

      <FormField label="Confirm password">
        <input className="field-input" type="password" placeholder="Repeat password" />
      </FormField>

      <FormField label="Display name">
        <input className="field-input" type="text" placeholder="Your name" />
      </FormField>

      <FormField label="Image">
      {/*The element exists on the page, it is active but it is not visible.*/}
      <input id="imageInput" className="file-input-hidden" type="file" accept="image/*"/>
      <div className="file-row">
      {/*Instead of what we hid - we will see that:*/}
      <label className="file-btn" htmlFor="imageInput">Choose file</label>
      <span className="file-name">No file chosen</span>
      </div>
      </FormField>
      {/* Submit button*/}
      <button className="primary-btn" type="button">
        Register
      </button>
    </AuthCard>
  );
}

