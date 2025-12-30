import { IHomepageB } from '@/lib/sanity/types/pages/IHomepageB';

export default function PageHomepageB({ data }: { data: IHomepageB }) {
  // console.log('Homepage B data:', data);
  return (
    <div>
      <h1>{data?.settings?.title}</h1>
      {/* {data?.content?.title && <h2>{data.content.title}</h2>} */}
    </div>
  );
}
