import React from 'react';
import { useFormik } from 'formik';

const AddUser = ({ onClose }) => {
  const formik = useFormik({
    initialValues: {
      firstName: '',
      lastName: '',
      displayName: '',
      email: '',
      password: '',
      role: '',
      setDefaultPassword: false,
    },
    onSubmit: (values) => {
      // handle form submission
      console.debug(values);
      onClose();
    },
  });
  /* eslint-disable i18next/no-literal-string */
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50 overflow-y-auto">
      <div className="bg-backgroundColor p-4 md:p-10 w-full md:w-3/4 max-h-screen overflow-y-auto border border-borderColor">
        <div className="flex justify-between items-center mb-8 border-b-2 border-borderColor pb-3">
          <h2 className="text-xl font-semibold text-headerColor">
            Create New User
          </h2>
          <button onClick={onClose} className="text-xl font-thin text-textColor">
            X Close
          </button>
        </div>
        <form onSubmit={formik.handleSubmit}>
          <div className="flex flex-col gap-8 md:gap-16 mt-4">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col md:flex-row gap-4">
                <label className="flex flex-col flex-1 font-thin gap-1 text-textColor">
                  <p className="text-headerColor">First Name</p>
                  <input
                    type="text"
                    name="firstName"
                    placeholder="First Name"
                    onChange={formik.handleChange}
                    value={formik.values.firstName}
                    className="border border-borderColor p-2 bg-surfaceColor text-textColor"
                  />
                </label>
                <label className="flex flex-col flex-1 font-thin gap-1 text-textColor">
                  <p className="text-headerColor">Last Name</p>
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Last Name"
                    onChange={formik.handleChange}
                    value={formik.values.lastName}
                    className="border border-borderColor p-2 bg-surfaceColor text-textColor"
                  />
                </label>
              </div>
              <div className="flex flex-col md:flex-row gap-4">
                <label className="flex-1 flex flex-col w-full md:w-1/2 font-thin gap-1 text-textColor">
                  <p className="text-headerColor">Display Name</p>
                  <input
                    type="name"
                    // name="name"
                    name="displayName"
                    placeholder="Display Name"
                    onChange={formik.handleChange}
                    value={formik.values.displayName}
                    className="border border-borderColor p-2 bg-surfaceColor text-textColor"
                  />
                </label>
                <div className="flex-1 hidden md:block"></div>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col md:flex-row md:justify-between border-b border-borderColor pb-2 mb-2">
                <p className="font-semibold mb-2 md:mb-0 text-headerColor">Login details</p>
                <label className="flex gap-2 text-textColor">
                  <input
                    type="checkbox"
                    name="setDefaultPassword"
                    onChange={formik.handleChange}
                    checked={formik.values.setDefaultPassword}
                    className="checked:accent-[#17355D] accent-white bg-surfaceColor border border-borderColor focus:accent-[#17355D]"
                  />
                  <p className="font-thin text-textColor">Set Default Password</p>
                </label>
              </div>
              <div className="flex flex-col md:flex-row gap-4">
                <label className="font-thin flex flex-col flex-1 gap-1 text-textColor">
                  <p className="text-headerColor">User Email*</p>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="Email"
                    onChange={formik.handleChange}
                    value={formik.values.email}
                    className="w-full font-thin bg-surfaceColor border border-borderColor p-2 text-textColor"
                  />
                </label>
                <label className="font-thin flex flex-col flex-1 gap-1 text-textColor">
                  <p className="text-headerColor">Password</p>
                  <input
                    type="password"
                    name="password"
                    disabled={formik.values.setDefaultPassword}
                    placeholder="Password"
                    onChange={formik.handleChange}
                    value={formik.values.password}
                    className="w-full font-thin border bg-surfaceColor border-borderColor p-2 text-textColor disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </label>
              </div>
              <div className="flex flex-col gap-2">
                <p className="text-headerColor">Select Role</p>
                <div className="flex gap-4">
                  <label className="flex gap-2 text-textColor">
                    <input
                      type="radio"
                      name="role"
                      value="admin"
                      onChange={formik.handleChange}
                      checked={formik.values.role === 'admin'}
                      className="accent-[#17355D] bg-surfaceColor border border-borderColor"
                    />
                    <p className="font-thin text-textColor">Admin</p>
                  </label>
                  <label className="flex gap-2 text-textColor">
                    <input
                      type="radio"
                      name="role"
                      value="member"
                      onChange={formik.handleChange}
                      checked={formik.values.role === 'member'}
                      className="accent-[#17355D] bg-surfaceColor border border-borderColor"
                    />
                    <p className="font-thin text-textColor">Member</p>
                  </label>
                </div>
              </div>
              <div className="flex flex-col md:flex-row gap-4 justify-center">
                <button
                  type="submit"
                  className="bg-[#16355D] hover:bg-[#BA2025] text-white py-2 px-4 rounded w-full md:w-auto"
                >
                  Create and Add User
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-[#16355D] hover:bg-[#BA2025] text-white py-2 px-4 rounded w-full md:w-auto"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
  /* eslint-disable i18next/no-literal-string */
};

export default AddUser;
