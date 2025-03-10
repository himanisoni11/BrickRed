import { Loading } from '@/components/shared';
import { useWebvisData } from 'hooks/useWebvisData';
import { useGetLatestEntry } from 'hooks/useGetLatestEntry';
import { WebvisStream } from '@/components/locations/WebvisStream';
import { useFormik } from 'formik';
import * as yup from 'yup';
import streamInputSchema from '@/lib/stream/streamInputSchema.json';
import { prepareFormData } from '@/lib/stream/streamHelper';
import { useState, useEffect } from 'react';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

// Validation schema configuration
const getValidationSchemas: Record<string, yup.AnySchema> = {
  text: yup.string().required(),
  number: yup
    .number()
    .required()
    .transform((value) => (Number.isNaN(value) ? null : value))
    .nullable()
    .min(0, ''),
  date: yup
    .date()
    .required()
    .transform((value) => (Number.isNaN(value) ? null : value))
    .nullable()
    .typeError('Invalid date')
    .min(new Date('2023-09-01'), ''),
  boolean: yup.boolean().required(),
  select: yup.mixed().required(),
};

// Generate validation schema dynamically
const generateValidationSchema = (fields: any[]) =>
  yup.object().shape(
    fields.reduce<Record<string, yup.AnySchema>>((shape, { name, type }) => {
      if (type in getValidationSchemas) {
        shape[name] = getValidationSchemas[type];
      }
      return shape;
    }, {})
  );

const useCounting = () => {
  const startStopCounting = async (isCounting: boolean, formData: any) => {
    const preparedData = prepareFormData(formData);
    const endpoint = isCounting ? '/stop' : '/start';
    try {
      const response = await fetch(`http://132.145.163.159:8003${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preparedData),
      });
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error('Failed to fetch');
      }
      throw error;
    }
  };

  return { startStopCounting };
};

const StreamViewer = () => {
  const WEBVIS_URL = 'http://132.145.163.159:8001';
  const metadata = useWebvisData(WEBVIS_URL);
  const { data: latestEntry, isLoading, isError } = useGetLatestEntry();
  const [connectionError, setConnectionError] = useState(false);
  const isCounting = metadata?.is_counting ?? false;
  const { startStopCounting } = useCounting();

  const validationSchema = generateValidationSchema(
    streamInputSchema.stream.inputFields
  );

  const formik = useFormik({
    initialValues: streamInputSchema.stream.inputFields.reduce(
      (values, field) => ({
        ...values,
        [field.name]: latestEntry
          ? latestEntry[field.name]
          : field.name === 'vendor_date'
            ? new Date().toISOString().slice(0, 10)
            : '',
      }),
      {}
    ),
    validationSchema,
    onSubmit: async (values) => {
      try {
        await startStopCounting(isCounting, values);
        setConnectionError(false);
      } catch (error) {
        console.error('Error starting/stopping counting:', error);
        setConnectionError(true);
      }
    },
  });

  useEffect(() => {
    if (isLoading) return;
    if (isError || connectionError) {
      console.error('Error fetching metadata or not connected to the stream.');
    }
  }, [isLoading, isError, connectionError]);

  return (
    /* eslint-disable i18next/no-literal-string */
    <div className="w-4/5 mx-auto p-6 z-0">
      <h1 className="text-2xl font-bold">Stream Viewer</h1>
      {isLoading && <Loading />}
      {isError || connectionError ? (
        <div className="text-red-600 text-lg">
          Error fetching metadata or not connected to the stream.
        </div>
      ) : null}
      <form onSubmit={formik.handleSubmit}>
        <div className="flex flex-wrap -mx-3 mb-6 mt-6">
          {streamInputSchema.stream.inputFields.map((field) => (
            <InputField key={field.name} field={field} formik={formik} />
          ))}
        </div>
        <ButtonFromTheme
          onClick={formik.handleSubmit}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline mt-4"
        >
          {isCounting ? 'Stop' : 'Start'} Counting
        </ButtonFromTheme>
      </form>
      <WebvisStream url={WEBVIS_URL} status={Boolean(metadata)} />
    </div>
  );
};

// Reusable InputField Component
const InputField = ({ field, formik }: { field: any; formik: any }) => (
  <div className="mb-4">
    <label
      className="block text-gray-700 text-sm font-bold"
      htmlFor={field.name}
    >
      {field.label}
    </label>
    <input
      type={field.type === 'date' ? 'date' : field.type}
      name={field.name}
      id={field.name}
      value={formik.values[field.name]}
      onChange={formik.handleChange}
      onBlur={formik.handleBlur}
      className="shadow-none appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-white"
    />
    {formik.touched[field.name] && formik.errors[field.name] && (
      <div className="text-red-500 text-sm">{formik.errors[field.name]}</div>
    )}
  </div>
);
export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(locale ? await serverSideTranslations(locale, ['common']) : {}),
    },
  };
}


export default StreamViewer;
