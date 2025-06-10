import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { 
  Coins, ShoppingCart, Zap, Star, Crown, Award, Trophy, Shield,
  Sparkles, Brain, Rocket, Target, Diamond, Gift, CreditCard,
  Check, Plus, Minus, Clock, History, Package
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface CryptoCurrency {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  volume_24h: number;
  image: string;
  price_change_24h: number;
}

interface Portfolio {
  symbol: string;
  amount: number;
  avgBuyPrice: number;
  currentValue: number;
  profitLoss: number;
  profitLossPercent: number;
}

interface Transaction {
  id: string;
  type: 'buy' | 'sell';
  symbol: string;
  amount: number;
  price: number;
  total: number;
  timestamp: Date;
}

export default function CryptoStore() {
  const { user, isLoading: authLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoCurrency | null>(null);
  const [tradingAmount, setTradingAmount] = useState('');
  const [tradingType, setTradingType] = useState<'buy' | 'sell'>('buy');
  const [showTradingDialog, setShowTradingDialog] = useState(false);
  const [watchlist, setWatchlist] = useState<string[]>(['bitcoin', 'ethereum', 'cardano']);
  const [portfolio, setPortfolio] = useState<Portfolio[]>([]);
  const [balance, setBalance] = useState(10000); // Starting balance in USD
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  const { toast } = useToast();

  // Fetch cryptocurrency data from CoinGecko API
  const { data: cryptoData, isLoading, error } = useQuery({
    queryKey: ['crypto-prices'],
    queryFn: async () => {
      const response = await fetch(
        'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false'
      );
      if (!response.ok) {
        throw new Error('Failed to fetch crypto data');
      }
      return response.json() as Promise<CryptoCurrency[]>;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const filteredCryptos = cryptoData?.filter(crypto =>
    crypto.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    crypto.symbol.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const watchlistCryptos = cryptoData?.filter(crypto => 
    watchlist.includes(crypto.id)
  ) || [];

  const handleTrade = () => {
    if (!selectedCrypto || !tradingAmount || !user) return;

    const amount = parseFloat(tradingAmount);
    const total = amount * selectedCrypto.current_price;

    if (tradingType === 'buy') {
      if (total > balance) {
        toast({
          title: "Insufficient funds",
          description: "You don't have enough balance for this trade.",
          variant: "destructive",
        });
        return;
      }

      // Update balance
      setBalance(prev => prev - total);

      // Update portfolio
      setPortfolio(prev => {
        const existingPosition = prev.find(p => p.symbol === selectedCrypto.symbol);
        if (existingPosition) {
          const newAmount = existingPosition.amount + amount;
          const newAvgPrice = ((existingPosition.amount * existingPosition.avgBuyPrice) + total) / newAmount;
          return prev.map(p => 
            p.symbol === selectedCrypto.symbol 
              ? {
                  ...p,
                  amount: newAmount,
                  avgBuyPrice: newAvgPrice,
                  currentValue: newAmount * selectedCrypto.current_price,
                  profitLoss: (newAmount * selectedCrypto.current_price) - (newAmount * newAvgPrice),
                  profitLossPercent: ((selectedCrypto.current_price - newAvgPrice) / newAvgPrice) * 100
                }
              : p
          );
        } else {
          return [...prev, {
            symbol: selectedCrypto.symbol,
            amount,
            avgBuyPrice: selectedCrypto.current_price,
            currentValue: total,
            profitLoss: 0,
            profitLossPercent: 0
          }];
        }
      });
    } else {
      // Sell logic
      const position = portfolio.find(p => p.symbol === selectedCrypto.symbol);
      if (!position || position.amount < amount) {
        toast({
          title: "Insufficient holdings",
          description: "You don't have enough of this cryptocurrency to sell.",
          variant: "destructive",
        });
        return;
      }

      // Update balance
      setBalance(prev => prev + total);

      // Update portfolio
      setPortfolio(prev => 
        prev.map(p => 
          p.symbol === selectedCrypto.symbol 
            ? {
                ...p,
                amount: p.amount - amount,
                currentValue: (p.amount - amount) * selectedCrypto.current_price,
                profitLoss: ((p.amount - amount) * selectedCrypto.current_price) - ((p.amount - amount) * p.avgBuyPrice),
                profitLossPercent: p.amount - amount > 0 ? ((selectedCrypto.current_price - p.avgBuyPrice) / p.avgBuyPrice) * 100 : 0
              }
            : p
        ).filter(p => p.amount > 0)
      );
    }

    // Add transaction
    const transaction: Transaction = {
      id: Date.now().toString(),
      type: tradingType,
      symbol: selectedCrypto.symbol,
      amount,
      price: selectedCrypto.current_price,
      total,
      timestamp: new Date()
    };
    setTransactions(prev => [transaction, ...prev]);

    toast({
      title: `${tradingType === 'buy' ? 'Bought' : 'Sold'} ${selectedCrypto.symbol.toUpperCase()}`,
      description: `${tradingType === 'buy' ? 'Purchased' : 'Sold'} ${amount} ${selectedCrypto.symbol.toUpperCase()} for $${total.toFixed(2)}`,
    });

    setShowTradingDialog(false);
    setTradingAmount('');
    setSelectedCrypto(null);
  };

  const toggleWatchlist = (cryptoId: string) => {
    setWatchlist(prev => 
      prev.includes(cryptoId) 
        ? prev.filter(id => id !== cryptoId)
        : [...prev, cryptoId]
    );
  };

  const openTradingDialog = (crypto: CryptoCurrency, type: 'buy' | 'sell') => {
    setSelectedCrypto(crypto);
    setTradingType(type);
    setShowTradingDialog(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatPercent = (percent: number) => {
    return `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`;
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading crypto store...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please sign in to access the crypto store</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button asChild>
              <a href="/auth">Sign In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalPortfolioValue = portfolio.reduce((sum, position) => sum + position.currentValue, 0);
  const totalProfitLoss = portfolio.reduce((sum, position) => sum + position.profitLoss, 0);
  const totalProfitLossPercent = totalPortfolioValue > 0 ? (totalProfitLoss / (totalPortfolioValue - totalProfitLoss)) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Crypto Store</h1>
          <p className="text-gray-600">Trade cryptocurrencies with real-time prices</p>
        </div>

        {/* Portfolio Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Account Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(balance)}</div>
              <p className="text-xs text-muted-foreground">Available for trading</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Portfolio Value</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalPortfolioValue)}</div>
              <p className="text-xs text-muted-foreground">Current holdings</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total P&L</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${totalProfitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(totalProfitLoss)}
              </div>
              <p className={`text-xs ${totalProfitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatPercent(totalProfitLossPercent)}
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(balance + totalPortfolioValue)}</div>
              <p className="text-xs text-muted-foreground">Balance + Holdings</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="markets" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="markets">Markets</TabsTrigger>
            <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
            <TabsTrigger value="watchlist">Watchlist</TabsTrigger>
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
          </TabsList>

          {/* Markets Tab */}
          <TabsContent value="markets" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Cryptocurrency Markets</CardTitle>
                  <div className="flex items-center space-x-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search cryptocurrencies..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : error ? (
                  <div className="text-center py-8">
                    <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <p className="text-red-600">Failed to load cryptocurrency data</p>
                    <p className="text-sm text-gray-500 mt-2">Please check your internet connection</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredCryptos.map((crypto) => (
                      <div key={crypto.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                        <div className="flex items-center space-x-4">
                          <img src={crypto.image} alt={crypto.name} className="w-8 h-8" />
                          <div>
                            <p className="font-medium">{crypto.name}</p>
                            <p className="text-sm text-gray-500">{crypto.symbol.toUpperCase()}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-6">
                          <div className="text-right">
                            <p className="font-medium">{formatCurrency(crypto.current_price)}</p>
                            <div className={`flex items-center text-sm ${
                              crypto.price_change_percentage_24h >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {crypto.price_change_percentage_24h >= 0 ? (
                                <TrendingUp className="h-3 w-3 mr-1" />
                              ) : (
                                <TrendingDown className="h-3 w-3 mr-1" />
                              )}
                              {formatPercent(crypto.price_change_percentage_24h)}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleWatchlist(crypto.id)}
                            >
                              <Star className={`h-4 w-4 ${watchlist.includes(crypto.id) ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openTradingDialog(crypto, 'buy')}
                            >
                              Buy
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openTradingDialog(crypto, 'sell')}
                            >
                              Sell
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Portfolio Tab */}
          <TabsContent value="portfolio" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Portfolio</CardTitle>
                <CardDescription>Current cryptocurrency holdings</CardDescription>
              </CardHeader>
              <CardContent>
                {portfolio.length === 0 ? (
                  <div className="text-center py-8">
                    <Wallet className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No holdings yet</h3>
                    <p className="text-gray-600">Start trading to build your portfolio</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {portfolio.map((position) => (
                      <div key={position.symbol} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-medium">{position.symbol.toUpperCase()}</p>
                          <p className="text-sm text-gray-500">{position.amount.toFixed(6)} coins</p>
                        </div>
                        
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(position.currentValue)}</p>
                          <div className={`text-sm ${position.profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCurrency(position.profitLoss)} ({formatPercent(position.profitLossPercent)})
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const crypto = cryptoData?.find(c => c.symbol.toLowerCase() === position.symbol.toLowerCase());
                              if (crypto) openTradingDialog(crypto, 'buy');
                            }}
                          >
                            Buy More
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const crypto = cryptoData?.find(c => c.symbol.toLowerCase() === position.symbol.toLowerCase());
                              if (crypto) openTradingDialog(crypto, 'sell');
                            }}
                          >
                            Sell
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Watchlist Tab */}
          <TabsContent value="watchlist" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Watchlist</CardTitle>
                <CardDescription>Cryptocurrencies you're tracking</CardDescription>
              </CardHeader>
              <CardContent>
                {watchlistCryptos.length === 0 ? (
                  <div className="text-center py-8">
                    <Eye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Empty watchlist</h3>
                    <p className="text-gray-600">Add cryptocurrencies to track their performance</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {watchlistCryptos.map((crypto) => (
                      <div key={crypto.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                        <div className="flex items-center space-x-4">
                          <img src={crypto.image} alt={crypto.name} className="w-8 h-8" />
                          <div>
                            <p className="font-medium">{crypto.name}</p>
                            <p className="text-sm text-gray-500">{crypto.symbol.toUpperCase()}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-6">
                          <div className="text-right">
                            <p className="font-medium">{formatCurrency(crypto.current_price)}</p>
                            <div className={`flex items-center text-sm ${
                              crypto.price_change_percentage_24h >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {crypto.price_change_percentage_24h >= 0 ? (
                                <TrendingUp className="h-3 w-3 mr-1" />
                              ) : (
                                <TrendingDown className="h-3 w-3 mr-1" />
                              )}
                              {formatPercent(crypto.price_change_percentage_24h)}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleWatchlist(crypto.id)}
                            >
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openTradingDialog(crypto, 'buy')}
                            >
                              Buy
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Transactions Tab */}
          <TabsContent value="transactions" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Transaction History</CardTitle>
                <CardDescription>Your recent trading activity</CardDescription>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <div className="text-center py-8">
                    <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions yet</h3>
                    <p className="text-gray-600">Your trading history will appear here</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {transactions.map((transaction) => (
                      <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className={`p-2 rounded-full ${
                            transaction.type === 'buy' ? 'bg-green-100' : 'bg-red-100'
                          }`}>
                            {transaction.type === 'buy' ? (
                              <ArrowUpRight className={`h-4 w-4 text-green-600`} />
                            ) : (
                              <ArrowDownRight className={`h-4 w-4 text-red-600`} />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">
                              {transaction.type === 'buy' ? 'Bought' : 'Sold'} {transaction.symbol.toUpperCase()}
                            </p>
                            <p className="text-sm text-gray-500">
                              {transaction.amount.toFixed(6)} coins at {formatCurrency(transaction.price)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(transaction.total)}</p>
                          <p className="text-sm text-gray-500">
                            {transaction.timestamp.toLocaleDateString()} {transaction.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Trading Dialog */}
        <Dialog open={showTradingDialog} onOpenChange={setShowTradingDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {tradingType === 'buy' ? 'Buy' : 'Sell'} {selectedCrypto?.name}
              </DialogTitle>
              <DialogDescription>
                Current price: {selectedCrypto ? formatCurrency(selectedCrypto.current_price) : ''}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="amount">Amount ({selectedCrypto?.symbol.toUpperCase()})</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0.00"
                  value={tradingAmount}
                  onChange={(e) => setTradingAmount(e.target.value)}
                />
              </div>
              
              {tradingAmount && selectedCrypto && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between mb-2">
                    <span>Amount:</span>
                    <span>{tradingAmount} {selectedCrypto.symbol.toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span>Price per coin:</span>
                    <span>{formatCurrency(selectedCrypto.current_price)}</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span>Total:</span>
                    <span>{formatCurrency(parseFloat(tradingAmount) * selectedCrypto.current_price)}</span>
                  </div>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowTradingDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleTrade}
                disabled={!tradingAmount || parseFloat(tradingAmount) <= 0}
                className={tradingType === 'buy' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
              >
                {tradingType === 'buy' ? 'Buy' : 'Sell'} {selectedCrypto?.symbol.toUpperCase()}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}