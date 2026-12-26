import { getPlaylist } from "@/apis/music";
import { gequbao_wangyiyun } from "@/mock/gequbao";
import { useQuery } from "@tanstack/react-query";
import type { Song } from "amplitudejs";

type CategoryWangyiyunProps = {
  onSearchComplete: (list: Song[]) => void;
  onSearchStart: () => void;
};


const initialId = gequbao_wangyiyun[0]?.id;

export function CategoryWangyiyun(props: CategoryWangyiyunProps) {
  const { onSearchComplete, onSearchStart } = props;

  useQuery({
    queryKey: ["gequbao_wangyiyun_init_data"],
    queryFn: async () => {
      onSearchStart?.();
      const { data } = await getPlaylist({ id: initialId as number });
      const { tracks = [] } = data ?? {};
      onSearchComplete?.(tracks as Song[]);
      return data;
    },
    enabled: !!initialId,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
  });

  const handleSearch = async (item: { id: number; name: string }) => {
    const { id } = item;
    onSearchStart?.();
    const { data } = await getPlaylist({ id });
    const { tracks = [] } = data ?? {};
    onSearchComplete?.(tracks as Song[]);
  };
  return (
    <div className="flex gap-2 flex-wrap">
      <span className="flex shrink-0 py-0.5">网易云榜: </span>
      <div className="flex-1 gap-1 flex flex-wrap">
        {gequbao_wangyiyun.map((item) => {
          const { id, name } = item;
          return (
            <button
              className="shrink-0 category-button"
              key={id}
              onClick={() => handleSearch(item)}
            >
              {name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
