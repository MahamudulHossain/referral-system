import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createReferral } from "../services/referralApi.tsx";
import type { Priority } from "../types/referral";

export default function ReferralForm() {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        patientName: "",
        clinicName: "",
        serviceType: "",
        priority: "ROUTINE" as Priority,
    });

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        setLoading(true);

        try {
            await createReferral(form);

            navigate("/");
        } finally {
            setLoading(false);
        }
    }

    function updateField(
        field: keyof typeof form,
        value: string
    ) {
        setForm((current) => ({
            ...current,
            [field]: value,
        }));
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >
            <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Patient Name
                </label>

                <input
                    required
                    value={form.patientName}
                    onChange={(e) =>
                        updateField("patientName", e.target.value)
                    }
                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                    placeholder="John Doe"
                />
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Clinic Name
                </label>

                <input
                    required
                    value={form.clinicName}
                    onChange={(e) =>
                        updateField("clinicName", e.target.value)
                    }
                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                    placeholder="City Medical Center"
                />
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Service Type
                </label>

                <input
                    required
                    value={form.serviceType}
                    onChange={(e) =>
                        updateField("serviceType", e.target.value)
                    }
                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                    placeholder="Cardiology"
                />
            </div>

            <div>
                <label className="mb-3 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Priority
                </label>

                <div className="flex gap-6 dark:text-gray-200">
                    <label className="flex items-center gap-2">
                        <input
                            type="radio"
                            value="ROUTINE"
                            checked={form.priority === "ROUTINE"}
                            onChange={(e) =>
                                updateField(
                                    "priority",
                                    e.target.value
                                )
                            }
                        />

                        Routine
                    </label>

                    <label className="flex items-center gap-2">
                        <input
                            type="radio"
                            value="URGENT"
                            checked={form.priority === "URGENT"}
                            onChange={(e) =>
                                updateField(
                                    "priority",
                                    e.target.value
                                )
                            }
                        />

                        Urgent
                    </label>
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
                <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    className="rounded-md bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading
                        ? "Submitting..."
                        : "Submit Referral"}
                </button>
            </div>
        </form>
    );
}