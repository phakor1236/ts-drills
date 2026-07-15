// ---- 周邊:已寫好,不要動 ----
// 假 RPC:把 eventscope 索引器的日常濃縮成幾個 async 方法。

export class RpcError extends Error {}

export class FakeRpc {
  head: number;
  private checkpointValue: number | null;
  private flaky = new Set<string>(); // ping 會爆的地址

  // 平行度偵測(題 9 用):同時在飛的請求數
  activeNow = 0;
  peakActive = 0;

  constructor(head: number, checkpoint: number | null = null) {
    this.head = head;
    this.checkpointValue = checkpoint;
  }

  async getBlockNumber(): Promise<number> {
    return this.head;
  }

  async getCheckpoint(): Promise<number | null> {
    return this.checkpointValue;
  }

  // 回該區塊的時間戳(假資料:區塊號 × 1000)
  async getBlockTime(blockNumber: number): Promise<number> {
    this.activeNow++;
    this.peakActive = Math.max(this.peakActive, this.activeNow);
    await Promise.resolve(); // 模擬網路來回
    await Promise.resolve();
    this.activeNow--;
    return blockNumber * 1000;
  }

  // 探測某個合約地址;被 armFlaky 過的會爆 RpcError
  async ping(addr: string): Promise<"ok"> {
    if (this.flaky.has(addr)) throw new RpcError(`rpc flaky for ${addr}`);
    return "ok";
  }

  armFlaky(addr: string): void {
    this.flaky.add(addr);
  }
}
