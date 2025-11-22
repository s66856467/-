import React, { useState, useEffect } from 'react';
import { getRecords, clearRecords } from '../services/storageService';
import { UserRecord } from '../types';

interface AdminDashboardProps {
  onClose: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  const [records, setRecords] = useState<UserRecord[]>([]);

  useEffect(() => {
    setRecords(getRecords().reverse()); // Show newest first
  }, []);

  const downloadCSV = () => {
    if (records.length === 0) return;
    
    const headers = ['ID', '姓名', '性别', '出生日期', '出生时间', '出生地点', '提交时间'];
    const csvContent = [
      headers.join(','),
      ...records.map(r => [
        r.id,
        `"${r.name}"`,
        r.gender,
        r.birthDate,
        r.birthTime,
        `"${r.birthPlace}"`,
        r.createdAt
      ].join(','))
    ].join('\n');

    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `destiny_users_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClear = () => {
    if (window.confirm("确定要清空所有记录吗？此操作不可恢复。")) {
      clearRecords();
      setRecords([]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-mystic-dark border border-mystic-gold/50 rounded-xl w-full max-w-5xl h-[80vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-700 bg-purple-900/20">
          <h2 className="text-2xl font-bold text-mystic-gold font-serif">后台管理 - 用户数据</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        {/* Actions */}
        <div className="p-4 flex gap-4 bg-gray-900/50 border-b border-gray-800">
          <button
            onClick={downloadCSV}
            disabled={records.length === 0}
            className="px-4 py-2 bg-green-700 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="mr-2">📥</span> 导出 CSV 表格
          </button>
          <button
            onClick={handleClear}
            disabled={records.length === 0}
            className="px-4 py-2 bg-red-900/50 hover:bg-red-800 text-red-200 rounded-lg text-sm font-medium transition-colors flex items-center border border-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="mr-2">🗑️</span> 清空数据
          </button>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto p-4">
          {records.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500">
              <p>暂无用户数据</p>
            </div>
          ) : (
            <div className="min-w-full inline-block align-middle">
              <div className="border border-gray-700 rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-700">
                  <thead className="bg-gray-800">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">姓名</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">性别</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">出生日期</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">时间</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">地点</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">提交时间</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800 bg-mystic-dark/50">
                    {records.map((record) => (
                      <tr key={record.id} className="hover:bg-purple-900/10 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{record.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{record.gender}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{record.birthDate}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{record.birthTime}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{record.birthPlace}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-xs">
                          {new Date(record.createdAt).toLocaleString('zh-CN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4 bg-gray-900 text-xs text-gray-600 text-center border-t border-gray-800">
          数据仅保存在本地浏览器中，清除浏览器缓存会丢失数据。
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;